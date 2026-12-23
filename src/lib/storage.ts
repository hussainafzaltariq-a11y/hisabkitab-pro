import type {
  AppPersistedState,
  BackupPayload,
  BusinessProfile,
  CatalogItem,
  InvoicePayment,
  InvoiceRecord,
  Language,
  PaymentConfig,
  PaymentMethod,
} from '@/types';
import { deriveInvoiceStatus } from './calculations';
import {
  DEFAULT_CATALOG,
  DEFAULT_PAYMENTS,
  DEFAULT_PROFILE,
  createSeedInvoices,
} from './seed';

/**
 * StorageRepository abstraction designed for offline-first localStorage today
 * and clean Supabase cloud-sync adapter injection in Phase 4.
 */
export interface StorageRepository {
  loadAll(): AppPersistedState;
  saveLanguage(lang: Language): void;
  saveProfile(profile: BusinessProfile): void;
  savePayments(payments: PaymentConfig): void;
  saveCatalog(catalog: CatalogItem[]): void;
  saveInvoices(invoices: InvoiceRecord[]): void;
  saveLastBackupAt(isoTimestamp: string | null): void;
  createBackup(state: AppPersistedState): BackupPayload;
  parseBackup(rawJson: string): BackupPayload | null;
  restoreBackup(payload: BackupPayload): AppPersistedState;
}

const STORAGE_KEYS = {
  PROFILE: 'hk_profile_v3',
  PAYMENTS: 'hk_payments_v3',
  CATALOG: 'hk_catalog_v3',
  INVOICES: 'hk_invoices_v3',
  LANG: 'hk_lang_v3',
  LAST_BACKUP: 'hk_last_backup_at_v3',
} as const;

/** Legacy prototype keys for seamless upgrade migration */
const LEGACY_KEYS = {
  BUSINESS: 'hk_business_info_v2',
  LOGO: 'hk_business_logo_v2',
  PAYMENT: 'hk_payment_methods_v2',
  KHATA: 'hk_khata_records_v2',
  LANG: 'hk_app_lang_v2',
} as const;

const BACKUP_SCHEMA_VERSION = 4;

const VALID_METHODS: PaymentMethod[] = ['cash', 'jazzcash', 'easypaisa', 'bank'];

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function normalizePaymentsArray(
  rawPayments: unknown,
  legacyPaid: number,
  fallbackDate: string,
  invoiceId: string
): InvoicePayment[] {
  if (Array.isArray(rawPayments)) {
    const normalized: InvoicePayment[] = [];
    rawPayments.forEach((entry, idx) => {
      if (!entry || typeof entry !== 'object') return;
      const obj = entry as Record<string, unknown>;
      const amount = Math.max(0, Number(obj.amount) || 0);
      if (amount <= 0) return;
      const methodRaw = String(obj.method || 'cash') as PaymentMethod;
      const method: PaymentMethod = VALID_METHODS.includes(methodRaw) ? methodRaw : 'cash';
      normalized.push({
        id: typeof obj.id === 'string' && obj.id ? obj.id : `pay-${invoiceId}-${idx}`,
        amount,
        date: typeof obj.date === 'string' && obj.date ? obj.date : fallbackDate,
        method,
        note: String(obj.note || ''),
      });
    });
    return normalized;
  }

  // Backward compatibility: older saved invoices only stored a numeric `paid` total
  if (legacyPaid > 0) {
    return [
      {
        id: `pay-init-${invoiceId}`,
        amount: legacyPaid,
        date: fallbackDate,
        method: 'cash',
        note: '',
      },
    ];
  }

  return [];
}

function normalizeLegacyInvoice(raw: Record<string, unknown>, index: number): InvoiceRecord {
  const nowIso = new Date().toISOString();
  const id = typeof raw.id === 'string' && raw.id ? raw.id : `inv-mig-${Date.now()}-${index}`;
  const date = String(raw.date || new Date().toISOString().split('T')[0]);
  const subtotal = Number(raw.subtotal) || 0;
  const grandTotal = Number(raw.grandTotal) || subtotal;
  const rawPaid = Math.max(0, Number(raw.paid) || 0);

  const payments = normalizePaymentsArray(raw.payments, rawPaid, date, id);
  const sumPayments = payments.reduce((acc, p) => acc + p.amount, 0);
  const paid = Array.isArray(raw.payments) && payments.length > 0 ? sumPayments : rawPaid;
  const balanceDue = Math.max(0, Number((grandTotal - paid).toFixed(2)));
  const status = deriveInvoiceStatus(grandTotal, paid);

  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items = rawItems.map((item, idx) => {
    const obj = item as Record<string, unknown>;
    return {
      id: typeof obj.id === 'string' ? obj.id : `mig-${index}-${idx}`,
      catalogItemId: typeof obj.catalogItemId === 'string' ? obj.catalogItemId : undefined,
      desc: String(obj.desc || ''),
      unit: (typeof obj.unit === 'string'
        ? obj.unit
        : 'pcs') as InvoiceRecord['items'][number]['unit'],
      qty: Number(obj.qty) || 0,
      rate: Number(obj.rate) || 0,
    };
  });

  return {
    id,
    invoiceNumber: String(raw.invoiceNumber || `HK-${String(index + 1).padStart(3, '0')}`),
    date,
    dueDate: String(raw.dueDate || ''),
    clientName: String(raw.clientName || ''),
    clientPhone: String(raw.clientPhone || ''),
    clientAddress: String(raw.clientAddress || ''),
    currency: (raw.currency as InvoiceRecord['currency']) || 'PKR',
    mode: (raw.mode as InvoiceRecord['mode']) || 'shop',
    agriRateType: (raw.agriRateType as InvoiceRecord['agriRateType']) || 'cash',
    cropSeason: (raw.cropSeason as InvoiceRecord['cropSeason']) || 'wheat_rabi_2026',
    items:
      items.length > 0
        ? items
        : [{ id: `empty-${index}`, desc: '', unit: 'pcs', qty: 1, rate: 0 }],
    discount: Number(raw.discount) || 0,
    discountType: raw.discountType === 'percent' ? 'percent' : 'fixed',
    taxPercent: Number(raw.taxPercent) || 0,
    subtotal,
    discountAmount: Number(raw.discountAmount) || 0,
    taxAmount: Number(raw.taxAmount) || 0,
    grandTotal,
    paid,
    payments,
    balanceDue,
    note: String(raw.note || ''),
    status,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : nowIso,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : nowIso,
  };
}

export class LocalStorageRepository implements StorageRepository {
  loadAll(): AppPersistedState {
    if (!isBrowser()) {
      return {
        lang: 'ur',
        profile: { ...DEFAULT_PROFILE },
        payments: { ...DEFAULT_PAYMENTS },
        catalog: [...DEFAULT_CATALOG],
        invoices: createSeedInvoices(),
        lastBackupAt: null,
      };
    }

    // 1. Language
    const savedLang = (localStorage.getItem(STORAGE_KEYS.LANG) ||
      localStorage.getItem(LEGACY_KEYS.LANG)) as Language | null;
    const lang: Language = savedLang === 'en' ? 'en' : 'ur';

    // 2. Business Profile (+ legacy v2 migration)
    let profile = safeParse<BusinessProfile>(localStorage.getItem(STORAGE_KEYS.PROFILE));
    if (!profile) {
      const legacyBiz = safeParse<{ name?: string; phone?: string; address?: string }>(
        localStorage.getItem(LEGACY_KEYS.BUSINESS)
      );
      const legacyLogo = localStorage.getItem(LEGACY_KEYS.LOGO) || '';
      profile = {
        ...DEFAULT_PROFILE,
        ...(legacyBiz
          ? {
              name: legacyBiz.name || DEFAULT_PROFILE.name,
              phone: legacyBiz.phone || DEFAULT_PROFILE.phone,
              address: legacyBiz.address || DEFAULT_PROFILE.address,
              onboardingCompleted: true,
            }
          : {}),
        logoBase64: legacyLogo,
      };
      this.saveProfile(profile);
    } else {
      profile = { ...DEFAULT_PROFILE, ...profile };
    }

    // 3. Payments (+ legacy v2 migration)
    let payments = safeParse<PaymentConfig>(localStorage.getItem(STORAGE_KEYS.PAYMENTS));
    if (!payments) {
      const legacyPay = safeParse<PaymentConfig>(localStorage.getItem(LEGACY_KEYS.PAYMENT));
      payments = legacyPay
        ? {
            jc: { ...DEFAULT_PAYMENTS.jc, ...legacyPay.jc },
            ep: { ...DEFAULT_PAYMENTS.ep, ...legacyPay.ep },
            bank: { ...DEFAULT_PAYMENTS.bank, ...legacyPay.bank },
          }
        : { ...DEFAULT_PAYMENTS };
      this.savePayments(payments);
    }

    // 4. Catalog
    let catalog = safeParse<CatalogItem[]>(localStorage.getItem(STORAGE_KEYS.CATALOG));
    if (!catalog || !Array.isArray(catalog) || catalog.length === 0) {
      catalog = [...DEFAULT_CATALOG];
      this.saveCatalog(catalog);
    }

    // 5. Invoices / Khata (+ legacy v2 & Phase 1 migration)
    const rawV3Invoices = localStorage.getItem(STORAGE_KEYS.INVOICES);
    let invoices: InvoiceRecord[];
    if (rawV3Invoices !== null) {
      const parsed = safeParse<Record<string, unknown>[]>(rawV3Invoices);
      invoices = Array.isArray(parsed)
        ? parsed.map((r, i) => normalizeLegacyInvoice(r, i))
        : [];
    } else {
      const rawLegacy = localStorage.getItem(LEGACY_KEYS.KHATA);
      if (rawLegacy !== null) {
        const parsedLegacy = safeParse<Record<string, unknown>[]>(rawLegacy);
        invoices = Array.isArray(parsedLegacy)
          ? parsedLegacy.map((r, i) => normalizeLegacyInvoice(r, i))
          : [];
      } else {
        invoices = createSeedInvoices();
      }
      this.saveInvoices(invoices);
    }

    // 6. Last Backup Timestamp
    const lastBackupAt = localStorage.getItem(STORAGE_KEYS.LAST_BACKUP) || null;

    return { lang, profile, payments, catalog, invoices, lastBackupAt };
  }

  saveLanguage(lang: Language): void {
    if (!isBrowser()) return;
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  }

  saveProfile(profile: BusinessProfile): void {
    if (!isBrowser()) return;
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch (err) {
      console.error('Failed to persist profile:', err);
    }
  }

  savePayments(payments: PaymentConfig): void {
    if (!isBrowser()) return;
    try {
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
    } catch (err) {
      console.error('Failed to persist payments:', err);
    }
  }

  saveCatalog(catalog: CatalogItem[]): void {
    if (!isBrowser()) return;
    try {
      localStorage.setItem(STORAGE_KEYS.CATALOG, JSON.stringify(catalog));
    } catch (err) {
      console.error('Failed to persist catalog:', err);
    }
  }

  saveInvoices(invoices: InvoiceRecord[]): void {
    if (!isBrowser()) return;
    try {
      localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices));
    } catch (err) {
      console.error('Failed to persist invoices:', err);
    }
  }

  saveLastBackupAt(isoTimestamp: string | null): void {
    if (!isBrowser()) return;
    if (isoTimestamp) {
      localStorage.setItem(STORAGE_KEYS.LAST_BACKUP, isoTimestamp);
    } else {
      localStorage.removeItem(STORAGE_KEYS.LAST_BACKUP);
    }
  }

  createBackup(state: AppPersistedState): BackupPayload {
    const exportedAt = new Date().toISOString();
    return {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAt,
      app: 'hisabkitab-pro',
      data: {
        lang: state.lang,
        profile: state.profile,
        payments: state.payments,
        catalog: state.catalog,
        invoices: state.invoices,
        lastBackupAt: exportedAt,
      },
    };
  }

  parseBackup(rawJson: string): BackupPayload | null {
    const parsed = safeParse<Partial<BackupPayload>>(rawJson);
    if (!parsed || parsed.app !== 'hisabkitab-pro' || !parsed.data) {
      return null;
    }
    const { data } = parsed;
    if (!data.profile || !Array.isArray(data.invoices)) {
      return null;
    }
    return {
      schemaVersion: parsed.schemaVersion || BACKUP_SCHEMA_VERSION,
      exportedAt: parsed.exportedAt || new Date().toISOString(),
      app: 'hisabkitab-pro',
      data: {
        lang: data.lang === 'en' ? 'en' : 'ur',
        profile: { ...DEFAULT_PROFILE, ...data.profile },
        payments: {
          jc: { ...DEFAULT_PAYMENTS.jc, ...data.payments?.jc },
          ep: { ...DEFAULT_PAYMENTS.ep, ...data.payments?.ep },
          bank: { ...DEFAULT_PAYMENTS.bank, ...data.payments?.bank },
        },
        catalog:
          Array.isArray(data.catalog) && data.catalog.length > 0
            ? data.catalog
            : [...DEFAULT_CATALOG],
        invoices: data.invoices.map((r, i) =>
          normalizeLegacyInvoice(r as unknown as Record<string, unknown>, i)
        ),
        lastBackupAt:
          typeof data.lastBackupAt === 'string' ? data.lastBackupAt : parsed.exportedAt || null,
      },
    };
  }

  restoreBackup(payload: BackupPayload): AppPersistedState {
    const nextState: AppPersistedState = {
      lang: payload.data.lang,
      profile: payload.data.profile,
      payments: payload.data.payments,
      catalog: payload.data.catalog,
      invoices: payload.data.invoices,
      lastBackupAt: payload.data.lastBackupAt ?? payload.exportedAt ?? new Date().toISOString(),
    };
    this.saveLanguage(nextState.lang);
    this.saveProfile(nextState.profile);
    this.savePayments(nextState.payments);
    this.saveCatalog(nextState.catalog);
    this.saveInvoices(nextState.invoices);
    this.saveLastBackupAt(nextState.lastBackupAt);
    return nextState;
  }
}

export const storageRepo: StorageRepository = new LocalStorageRepository();

function csvEscape(value: string | number | undefined | null): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function triggerJsonBackupDownload(payload: BackupPayload): void {
  const dateStamp = new Date().toISOString().split('T')[0];
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hisabkitab-backup-${dateStamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function triggerKhataCsvDownload(invoices: InvoiceRecord[]): void {
  const headers = [
    'Invoice #',
    'Date',
    'Due Date',
    'Business Mode',
    'Crop Season',
    'Rate Type',
    'Client Name',
    'WhatsApp / Phone',
    'Address',
    'Currency',
    'Subtotal',
    'Discount',
    'Tax',
    'Grand Total',
    'Paid',
    'Balance Due',
    'Status',
    'Payments History',
    'Items Summary',
    'Note',
  ];

  const rows = invoices.map((inv) => {
    const itemsSummary = inv.items
      .filter((i) => i.desc.trim())
      .map((i) => `${i.desc} (${i.qty} ${i.unit} x ${i.rate})`)
      .join(' | ');

    const paymentsSummary = (inv.payments || [])
      .map((p) => `${p.date}: ${p.amount} (${p.method})${p.note ? ` - ${p.note}` : ''}`)
      .join(' | ');

    return [
      inv.invoiceNumber,
      inv.date,
      inv.dueDate,
      inv.mode,
      inv.mode === 'agri' ? inv.cropSeason : '',
      inv.mode === 'agri' ? inv.agriRateType : '',
      inv.clientName,
      inv.clientPhone,
      inv.clientAddress,
      inv.currency,
      inv.subtotal,
      inv.discountAmount,
      inv.taxAmount,
      inv.grandTotal,
      inv.paid,
      inv.balanceDue,
      inv.status,
      paymentsSummary,
      itemsSummary,
      inv.note,
    ].map(csvEscape);
  });

  // Prepend UTF-8 BOM so Urdu text renders cleanly in Excel & Google Sheets
  const csvContent =
    '\uFEFF' + [headers.map(csvEscape).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const dateStamp = new Date().toISOString().split('T')[0];
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hisabkitab-khata-${dateStamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
