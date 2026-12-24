'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  ActiveTab,
  AgriRateType,
  BackupPayload,
  BusinessMode,
  BusinessProfile,
  CatalogItem,
  CropSeasonId,
  InvoiceDraft,
  InvoiceItem,
  InvoicePayment,
  InvoiceRecord,
  Language,
  PaymentConfig,
  PaymentMethod,
  PrintFormat,
  ToastMessage,
} from '@/types';
import {
  calculateInvoice,
  deriveInvoiceStatus,
  generateNextInvoiceNumber,
  isBackupOverdue,
} from '@/lib/calculations';
import { i18n, type TranslationDict } from '@/lib/i18n';
import {
  DEFAULT_CATALOG,
  DEFAULT_PAYMENTS,
  DEFAULT_PROFILE,
  MODE_UNITS,
} from '@/lib/seed';
import {
  storageRepo,
  triggerJsonBackupDownload,
  triggerKhataCsvDownload,
} from '@/lib/storage';

function makeEmptyItem(mode: BusinessMode): InvoiceItem {
  const defaultUnit = MODE_UNITS[mode][0] || 'pcs';
  return {
    id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    desc: '',
    unit: defaultUnit,
    qty: 1,
    rate: 0,
  };
}

function createFreshDraft(
  profile: BusinessProfile,
  invoices: InvoiceRecord[]
): InvoiceDraft {
  return {
    invoiceNumber: generateNextInvoiceNumber(invoices),
    date: new Date().toISOString().split('T')[0],
    dueDate: '',
    clientName: '',
    clientPhone: '',
    clientAddress: '',
    currency: profile.mode === 'freelancer' ? profile.defaultCurrency : 'PKR',
    mode: profile.mode,
    agriRateType: 'cash',
    cropSeason: profile.defaultCropSeason || 'wheat_rabi_2026',
    items: [makeEmptyItem(profile.mode)],
    discount: 0,
    discountType: 'fixed',
    taxPercent: 0,
    paid: 0,
    payments: [],
    note: '',
  };
}

function reconcileInvoicePayments(
  existingPayments: InvoicePayment[] | undefined,
  targetPaid: number,
  fallbackDate: string
): InvoicePayment[] {
  const safePaid = Math.max(0, Number(targetPaid) || 0);
  const base = (existingPayments || []).filter((p) => p.amount > 0);
  const currentSum = base.reduce((sum, p) => sum + p.amount, 0);

  if (safePaid === 0) {
    return [];
  }

  if (Math.abs(currentSum - safePaid) < 0.005) {
    return base;
  }

  if (safePaid > currentSum) {
    const diff = Number((safePaid - currentSum).toFixed(2));
    return [
      ...base,
      {
        id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        amount: diff,
        date: fallbackDate || new Date().toISOString().split('T')[0],
        method: 'cash',
        note: '',
      },
    ];
  }

  // User manually lowered the paid field in the editor: replace with reconciled entry
  return [
    {
      id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      amount: safePaid,
      date: fallbackDate || new Date().toISOString().split('T')[0],
      method: 'cash',
      note: '',
    },
  ];
}

interface AppContextValue {
  hydrated: boolean;
  lang: Language;
  dict: TranslationDict;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  toggleLanguage: () => void;

  profile: BusinessProfile;
  updateProfile: (patch: Partial<BusinessProfile>) => void;
  switchBusinessMode: (mode: BusinessMode, silent?: boolean) => void;
  showOnboarding: boolean;
  completeOnboarding: (mode: BusinessMode, bizName?: string) => void;
  dismissOnboarding: () => void;

  payments: PaymentConfig;
  updatePayments: (next: PaymentConfig) => void;

  catalog: CatalogItem[];
  addCatalogItem: (item: Omit<CatalogItem, 'id'>) => void;
  updateCatalogItem: (id: string, patch: Partial<CatalogItem>) => void;
  deleteCatalogItem: (id: string) => void;
  resetModeCatalog: (mode: BusinessMode) => void;

  invoices: InvoiceRecord[];
  draft: InvoiceDraft;
  updateDraft: (patch: Partial<InvoiceDraft>) => void;
  setAgriRateType: (rateType: AgriRateType) => void;
  addDraftItemRow: () => void;
  addCatalogItemToDraft: (item: CatalogItem) => void;
  updateDraftItem: (index: number, patch: Partial<InvoiceItem>) => void;
  removeDraftItem: (index: number) => void;
  resetDraft: (notify?: boolean) => void;
  saveDraftToKhata: () => boolean;
  createInvoiceFromVoice: (params: {
    clientName: string;
    clientPhone: string;
    items: InvoiceItem[];
    isCredit: boolean;
    cropSeason?: CropSeasonId;
    paidAmount: number;
    paymentMethod: PaymentMethod;
    note?: string;
  }) => InvoiceRecord;
  loadVoiceDraftIntoEditor: (params: {
    clientName: string;
    clientPhone: string;
    items: InvoiceItem[];
    isCredit: boolean;
    cropSeason?: CropSeasonId;
    paidAmount: number;
    note?: string;
  }) => void;
  loadInvoiceIntoEditor: (id: string) => void;
  recordInvoicePayment: (invoiceId: string, payment: Omit<InvoicePayment, 'id'>) => boolean;
  markInvoicePaid: (id: string) => void;
  deleteInvoice: (id: string) => void;

  printFormat: PrintFormat;
  setPrintFormat: (fmt: PrintFormat) => void;

  lastBackupAt: string | null;
  showBackupReminder: boolean;
  dismissBackupReminder: () => void;
  exportJsonBackup: () => void;
  parseBackupJson: (raw: string) => BackupPayload | null;
  restoreJsonBackup: (payload: BackupPayload) => void;
  exportKhataCsv: () => void;

  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [lang, setLang] = useState<Language>('ur');
  const [activeTab, setActiveTab] = useState<ActiveTab>('invoice');
  const [profile, setProfile] = useState<BusinessProfile>(DEFAULT_PROFILE);
  const [payments, setPayments] = useState<PaymentConfig>(DEFAULT_PAYMENTS);
  const [catalog, setCatalog] = useState<CatalogItem[]>(DEFAULT_CATALOG);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [draft, setDraft] = useState<InvoiceDraft>(() => createFreshDraft(DEFAULT_PROFILE, []));
  const [printFormat, setPrintFormat] = useState<PrintFormat>('a4');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(null);
  const [backupReminderDismissed, setBackupReminderDismissed] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dict = useMemo(() => i18n[lang], [lang]);

  const showBackupReminder = useMemo(
    () => hydrated && !backupReminderDismissed && isBackupOverdue(invoices.length, lastBackupAt),
    [backupReminderDismissed, hydrated, invoices.length, lastBackupAt]
  );

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  // Hydrate offline-first state from storageRepo on client mount
  useEffect(() => {
    const state = storageRepo.loadAll();
    setLang(state.lang);
    setProfile(state.profile);
    setPayments(state.payments);
    setCatalog(state.catalog);
    setInvoices(state.invoices);
    setLastBackupAt(state.lastBackupAt);
    setDraft(createFreshDraft(state.profile, state.invoices));
    setShowOnboarding(!state.profile.onboardingCompleted);
    setHydrated(true);
  }, []);

  // Synchronize HTML lang & dir for RTL/LTR rendering
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ur' ? 'rtl' : 'ltr');
  }, [lang]);

  // Synchronize print format attribute on body so @media print applies A4 or 80mm thermal cleanly
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const effectiveFormat: PrintFormat = profile.mode === 'shop' ? printFormat : 'a4';
    document.body.dataset.printFormat = effectiveFormat;
  }, [printFormat, profile.mode]);

  const toggleLanguage = useCallback(() => {
    setLang((prev) => {
      const next: Language = prev === 'ur' ? 'en' : 'ur';
      storageRepo.saveLanguage(next);
      return next;
    });
  }, []);

  const updateProfile = useCallback((patch: Partial<BusinessProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      storageRepo.saveProfile(next);
      return next;
    });
  }, []);

  const switchBusinessMode = useCallback(
    (mode: BusinessMode, silent = false) => {
      setProfile((prev) => {
        const next: BusinessProfile = {
          ...prev,
          mode,
          onboardingCompleted: true,
        };
        storageRepo.saveProfile(next);
        return next;
      });

      setDraft((prev) => {
        const defaultUnit = MODE_UNITS[mode][0];
        return {
          ...prev,
          mode,
          currency: mode === 'freelancer' ? prev.currency : 'PKR',
          items: prev.items.map((item) =>
            item.desc.trim() === '' ? { ...item, unit: defaultUnit } : item
          ),
        };
      });

      if (mode !== 'shop') {
        setPrintFormat('a4');
      }

      if (!silent) {
        showToast(i18n[lang].toastModeChanged, 'success');
      }
    },
    [lang, showToast]
  );

  const completeOnboarding = useCallback(
    (mode: BusinessMode, bizName?: string) => {
      setProfile((prev) => {
        const next: BusinessProfile = {
          ...prev,
          mode,
          name: bizName?.trim() ? bizName.trim() : prev.name,
          onboardingCompleted: true,
        };
        storageRepo.saveProfile(next);
        return next;
      });
      setDraft((prev) => ({
        ...prev,
        mode,
        currency: mode === 'freelancer' ? prev.currency : 'PKR',
        items: [makeEmptyItem(mode)],
      }));
      if (mode !== 'shop') setPrintFormat('a4');
      setShowOnboarding(false);
      showToast(i18n[lang].toastModeChanged, 'success');
    },
    [lang, showToast]
  );

  const dismissOnboarding = useCallback(() => {
    updateProfile({ onboardingCompleted: true });
    setShowOnboarding(false);
  }, [updateProfile]);

  const updatePayments = useCallback((next: PaymentConfig) => {
    setPayments(next);
    storageRepo.savePayments(next);
  }, []);

  const addCatalogItem = useCallback(
    (item: Omit<CatalogItem, 'id'>) => {
      const nextItem: CatalogItem = {
        ...item,
        id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      setCatalog((prev) => {
        const next = [nextItem, ...prev];
        storageRepo.saveCatalog(next);
        return next;
      });
      showToast(i18n[lang].toastCatalogAdded, 'success');
    },
    [lang, showToast]
  );

  const updateCatalogItem = useCallback((id: string, patch: Partial<CatalogItem>) => {
    setCatalog((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, ...patch } : c));
      storageRepo.saveCatalog(next);
      return next;
    });
  }, []);

  const deleteCatalogItem = useCallback(
    (id: string) => {
      setCatalog((prev) => {
        const next = prev.filter((c) => c.id !== id);
        storageRepo.saveCatalog(next);
        return next;
      });
      showToast(i18n[lang].toastCatalogRemoved, 'info');
    },
    [lang, showToast]
  );

  const resetModeCatalog = useCallback(
    (mode: BusinessMode) => {
      setCatalog((prev) => {
        const others = prev.filter((c) => c.mode !== mode);
        const defaults = DEFAULT_CATALOG.filter((c) => c.mode === mode);
        const next = [...defaults, ...others];
        storageRepo.saveCatalog(next);
        return next;
      });
      showToast(i18n[lang].toastCatalogReset, 'info');
    },
    [lang, showToast]
  );

  const updateDraft = useCallback((patch: Partial<InvoiceDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  // When switching Cash vs Harvest-Credit in Agri mode, update linked catalog rows automatically
  const setAgriRateType = useCallback(
    (rateType: AgriRateType) => {
      setDraft((prev) => {
        const updatedItems = prev.items.map((row) => {
          if (!row.catalogItemId) return row;
          const cat = catalog.find((c) => c.id === row.catalogItemId);
          if (!cat) return row;
          const nextRate =
            rateType === 'credit' && cat.creditRate !== undefined
              ? cat.creditRate
              : cat.cashRate;
          return { ...row, rate: nextRate };
        });
        return { ...prev, agriRateType: rateType, items: updatedItems };
      });
    },
    [catalog]
  );

  const addDraftItemRow = useCallback(() => {
    setDraft((prev) => ({
      ...prev,
      items: [...prev.items, makeEmptyItem(profile.mode)],
    }));
  }, [profile.mode]);

  const addCatalogItemToDraft = useCallback(
    (catItem: CatalogItem) => {
      const displayName = lang === 'ur' ? catItem.nameUr : catItem.nameEn;
      setDraft((prev) => {
        const rate =
          profile.mode === 'agri' &&
          prev.agriRateType === 'credit' &&
          catItem.creditRate !== undefined
            ? catItem.creditRate
            : catItem.cashRate;

        const existingIdx = prev.items.findIndex(
          (i) => i.catalogItemId === catItem.id && i.rate === rate
        );
        if (existingIdx >= 0) {
          const nextItems = prev.items.map((item, idx) =>
            idx === existingIdx ? { ...item, qty: item.qty + 1 } : item
          );
          return { ...prev, items: nextItems };
        }

        const newRow: InvoiceItem = {
          id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          catalogItemId: catItem.id,
          desc: displayName,
          unit: catItem.unit,
          qty: 1,
          rate,
        };

        const hasOnlyBlankRow =
          prev.items.length === 1 &&
          prev.items[0].desc.trim() === '' &&
          Number(prev.items[0].rate) === 0;

        return {
          ...prev,
          items: hasOnlyBlankRow ? [newRow] : [...prev.items, newRow],
        };
      });

      showToast(`${i18n[lang].toastItemAddedToBill}: ${displayName}`, 'info');
    },
    [lang, profile.mode, showToast]
  );

  const updateDraftItem = useCallback((index: number, patch: Partial<InvoiceItem>) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    }));
  }, []);

  const removeDraftItem = useCallback(
    (index: number) => {
      setDraft((prev) => {
        if (prev.items.length === 1) {
          return { ...prev, items: [makeEmptyItem(profile.mode)] };
        }
        return { ...prev, items: prev.items.filter((_, idx) => idx !== index) };
      });
    },
    [profile.mode]
  );

  const resetDraft = useCallback(
    (notify = false) => {
      setDraft(createFreshDraft(profile, invoices));
      if (notify) {
        showToast(i18n[lang].toastNewInvoice, 'info');
      }
    },
    [invoices, lang, profile, showToast]
  );

  const saveDraftToKhata = useCallback((): boolean => {
    const clientName = draft.clientName.trim();
    if (!clientName) {
      showToast(i18n[lang].toastNeedClient, 'error');
      return false;
    }

    const invNumber = draft.invoiceNumber.trim() || generateNextInvoiceNumber(invoices);
    const calc = calculateInvoice(draft);
    const nowIso = new Date().toISOString();

    const existing = invoices.find((r) => r.invoiceNumber === invNumber);
    const reconciledPayments = reconcileInvoicePayments(
      draft.payments ?? existing?.payments,
      calc.paid,
      draft.date
    );

    const record: InvoiceRecord = {
      ...draft,
      id: existing ? existing.id : `inv-${Date.now()}`,
      invoiceNumber: invNumber,
      clientName,
      clientPhone: draft.clientPhone.trim(),
      clientAddress: draft.clientAddress.trim(),
      note: draft.note.trim(),
      mode: profile.mode,
      items: draft.items.map((item) => ({ ...item })),
      payments: reconciledPayments,
      subtotal: calc.subtotal,
      discountAmount: calc.discountAmount,
      taxAmount: calc.taxAmount,
      grandTotal: calc.grandTotal,
      paid: calc.paid,
      balanceDue: calc.balanceDue,
      status: calc.status,
      createdAt: existing ? existing.createdAt : nowIso,
      updatedAt: nowIso,
    };

    setInvoices((prev) => {
      const idx = prev.findIndex((r) => r.invoiceNumber === invNumber);
      const next = idx >= 0 ? prev.map((r, i) => (i === idx ? record : r)) : [record, ...prev];
      storageRepo.saveInvoices(next);
      return next;
    });

    setDraft((prev) => ({
      ...prev,
      id: record.id,
      invoiceNumber: record.invoiceNumber,
      payments: reconciledPayments,
    }));

    showToast(i18n[lang].toastSaved, 'success');
    return true;
  }, [draft, invoices, lang, profile.mode, showToast]);

  const createInvoiceFromVoice = useCallback(
    (params: {
      clientName: string;
      clientPhone: string;
      items: InvoiceItem[];
      isCredit: boolean;
      cropSeason?: CropSeasonId;
      paidAmount: number;
      paymentMethod: PaymentMethod;
      note?: string;
    }): InvoiceRecord => {
      const today = new Date().toISOString().split('T')[0];
      const nowIso = new Date().toISOString();
      const invNumber = generateNextInvoiceNumber(invoices);
      const safeItems =
        params.items.length > 0 ? params.items : [makeEmptyItem(profile.mode)];
      const safePaid = Math.max(0, Number(params.paidAmount) || 0);
      const currency =
        profile.mode === 'freelancer' ? profile.defaultCurrency : 'PKR';

      const voiceDraft: InvoiceDraft = {
        invoiceNumber: invNumber,
        date: today,
        dueDate: '',
        clientName: params.clientName.trim(),
        clientPhone: params.clientPhone.trim(),
        clientAddress: '',
        currency,
        mode: profile.mode,
        agriRateType: params.isCredit ? 'credit' : 'cash',
        cropSeason: params.cropSeason || profile.defaultCropSeason || 'wheat_rabi_2026',
        items: safeItems.map((i) => ({ ...i })),
        discount: 0,
        discountType: 'fixed',
        taxPercent: 0,
        paid: safePaid,
        note: (params.note || '').trim(),
      };

      const calc = calculateInvoice(voiceDraft);
      const initialPayments: InvoicePayment[] =
        safePaid > 0
          ? [
              {
                id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                amount: Number(safePaid.toFixed(2)),
                date: today,
                method: params.paymentMethod || 'cash',
                note: (params.note || '').trim(),
              },
            ]
          : [];

      const record: InvoiceRecord = {
        ...voiceDraft,
        id: `inv-${Date.now()}`,
        payments: initialPayments,
        subtotal: calc.subtotal,
        discountAmount: calc.discountAmount,
        taxAmount: calc.taxAmount,
        grandTotal: calc.grandTotal,
        paid: calc.paid,
        balanceDue: calc.balanceDue,
        status: calc.status,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const nextInvoices = [record, ...invoices];
      setInvoices(nextInvoices);
      storageRepo.saveInvoices(nextInvoices);
      setDraft((prev) =>
        prev.clientName.trim() === '' && prev.items.every((i) => !i.desc.trim())
          ? createFreshDraft(profile, nextInvoices)
          : prev
      );
      showToast(i18n[lang].toastVoiceInvoiceSaved, 'success');
      return record;
    },
    [invoices, lang, profile, showToast]
  );

  const loadVoiceDraftIntoEditor = useCallback(
    (params: {
      clientName: string;
      clientPhone: string;
      items: InvoiceItem[];
      isCredit: boolean;
      cropSeason?: CropSeasonId;
      paidAmount: number;
      note?: string;
    }) => {
      const today = new Date().toISOString().split('T')[0];
      const invNumber = generateNextInvoiceNumber(invoices);
      const safeItems =
        params.items.length > 0 ? params.items : [makeEmptyItem(profile.mode)];
      const safePaid = Math.max(0, Number(params.paidAmount) || 0);
      const currency =
        profile.mode === 'freelancer' ? profile.defaultCurrency : 'PKR';

      setDraft({
        invoiceNumber: invNumber,
        date: today,
        dueDate: '',
        clientName: params.clientName.trim(),
        clientPhone: params.clientPhone.trim(),
        clientAddress: '',
        currency,
        mode: profile.mode,
        agriRateType: params.isCredit ? 'credit' : 'cash',
        cropSeason: params.cropSeason || profile.defaultCropSeason || 'wheat_rabi_2026',
        items: safeItems.map((i) => ({ ...i })),
        discount: 0,
        discountType: 'fixed',
        taxPercent: 0,
        paid: safePaid,
        payments: [],
        note: (params.note || '').trim(),
      });
      setActiveTab('invoice');
      showToast(i18n[lang].toastVoiceDraftLoaded, 'info');
    },
    [invoices, lang, profile, showToast]
  );

  const loadInvoiceIntoEditor = useCallback(
    (id: string) => {
      const rec = invoices.find((r) => r.id === id);
      if (!rec) return;

      setDraft({
        id: rec.id,
        invoiceNumber: rec.invoiceNumber,
        date: rec.date,
        dueDate: rec.dueDate || '',
        clientName: rec.clientName,
        clientPhone: rec.clientPhone || '',
        clientAddress: rec.clientAddress || '',
        currency: rec.currency || 'PKR',
        mode: rec.mode || profile.mode,
        agriRateType: rec.agriRateType || 'cash',
        cropSeason: rec.cropSeason || 'wheat_rabi_2026',
        items:
          rec.items && rec.items.length > 0
            ? rec.items.map((item) => ({ ...item }))
            : [makeEmptyItem(profile.mode)],
        discount: rec.discount || 0,
        discountType: rec.discountType || 'fixed',
        taxPercent: rec.taxPercent || 0,
        paid: rec.paid || 0,
        payments: (rec.payments || []).map((p) => ({ ...p })),
        note: rec.note || '',
      });
      setActiveTab('invoice');
      showToast(i18n[lang].toastLoaded, 'info');
    },
    [invoices, lang, profile.mode, showToast]
  );

  const recordInvoicePayment = useCallback(
    (invoiceId: string, payment: Omit<InvoicePayment, 'id'>): boolean => {
      const safeAmount = Math.max(0, Number(payment.amount) || 0);
      if (safeAmount <= 0) {
        showToast(i18n[lang].toastPaymentInvalidAmount, 'error');
        return false;
      }

      const newEntry: InvoicePayment = {
        id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        amount: Number(safeAmount.toFixed(2)),
        date: payment.date || new Date().toISOString().split('T')[0],
        method: payment.method || 'cash',
        note: (payment.note || '').trim(),
      };

      let updatedRecord: InvoiceRecord | null = null;

      setInvoices((prev) => {
        const next = prev.map((rec) => {
          if (rec.id !== invoiceId) return rec;
          const existingPayments = rec.payments || [];
          const nextPayments = [...existingPayments, newEntry];
          const nextPaid = Number(
            nextPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0).toFixed(2)
          );
          const nextBalanceDue = Math.max(0, Number((rec.grandTotal - nextPaid).toFixed(2)));
          const nextStatus = deriveInvoiceStatus(rec.grandTotal, nextPaid);

          updatedRecord = {
            ...rec,
            payments: nextPayments,
            paid: nextPaid,
            balanceDue: nextBalanceDue,
            status: nextStatus,
            updatedAt: new Date().toISOString(),
          };
          return updatedRecord;
        });
        storageRepo.saveInvoices(next);
        return next;
      });

      // Keep active editor draft in sync if this invoice is currently open
      setDraft((prev) => {
        if (!updatedRecord || prev.id !== invoiceId) return prev;
        return {
          ...prev,
          paid: updatedRecord.paid,
          payments: updatedRecord.payments,
        };
      });

      showToast(i18n[lang].toastPaymentRecorded, 'success');
      return true;
    },
    [lang, showToast]
  );

  const markInvoicePaid = useCallback(
    (id: string) => {
      const today = new Date().toISOString().split('T')[0];
      let updatedRecord: InvoiceRecord | null = null;

      setInvoices((prev) => {
        const next = prev.map((r) => {
          if (r.id !== id) return r;
          const remaining = Math.max(0, Number((r.grandTotal - r.paid).toFixed(2)));
          const nextPayments: InvoicePayment[] =
            remaining > 0
              ? [
                  ...(r.payments || []),
                  {
                    id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    amount: remaining,
                    date: today,
                    method: 'cash',
                    note: '',
                  },
                ]
              : r.payments || [];

          updatedRecord = {
            ...r,
            payments: nextPayments,
            paid: r.grandTotal,
            balanceDue: 0,
            status: 'paid' as const,
            updatedAt: new Date().toISOString(),
          };
          return updatedRecord;
        });
        storageRepo.saveInvoices(next);
        return next;
      });

      setDraft((prev) => {
        if (!updatedRecord || prev.id !== id) return prev;
        return {
          ...prev,
          paid: updatedRecord.paid,
          payments: updatedRecord.payments,
        };
      });

      showToast(i18n[lang].toastMarkedPaid, 'success');
    },
    [lang, showToast]
  );

  const deleteInvoice = useCallback(
    (id: string) => {
      setInvoices((prev) => {
        const next = prev.filter((r) => r.id !== id);
        storageRepo.saveInvoices(next);
        return next;
      });
      showToast(i18n[lang].toastDeleted, 'info');
    },
    [lang, showToast]
  );

  const dismissBackupReminder = useCallback(() => {
    setBackupReminderDismissed(true);
  }, []);

  const exportJsonBackup = useCallback(() => {
    const payload = storageRepo.createBackup({
      lang,
      profile,
      payments,
      catalog,
      invoices,
      lastBackupAt,
    });
    triggerJsonBackupDownload(payload);
    storageRepo.saveLastBackupAt(payload.exportedAt);
    setLastBackupAt(payload.exportedAt);
    setBackupReminderDismissed(false);
    showToast(i18n[lang].toastBackupExported, 'success');
  }, [catalog, invoices, lang, lastBackupAt, payments, profile, showToast]);

  const parseBackupJson = useCallback((raw: string): BackupPayload | null => {
    return storageRepo.parseBackup(raw);
  }, []);

  const restoreJsonBackup = useCallback(
    (payload: BackupPayload) => {
      const restored = storageRepo.restoreBackup(payload);
      setLang(restored.lang);
      setProfile(restored.profile);
      setPayments(restored.payments);
      setCatalog(restored.catalog);
      setInvoices(restored.invoices);
      setLastBackupAt(restored.lastBackupAt);
      setDraft(createFreshDraft(restored.profile, restored.invoices));
      setShowOnboarding(false);
      showToast(i18n[restored.lang].toastBackupRestored, 'success');
    },
    [showToast]
  );

  const exportKhataCsv = useCallback(() => {
    triggerKhataCsvDownload(invoices);
    showToast(i18n[lang].toastCsvExported, 'success');
  }, [invoices, lang, showToast]);

  const value: AppContextValue = {
    hydrated,
    lang,
    dict,
    activeTab,
    setActiveTab,
    toggleLanguage,
    profile,
    updateProfile,
    switchBusinessMode,
    showOnboarding,
    completeOnboarding,
    dismissOnboarding,
    payments,
    updatePayments,
    catalog,
    addCatalogItem,
    updateCatalogItem,
    deleteCatalogItem,
    resetModeCatalog,
    invoices,
    draft,
    updateDraft,
    setAgriRateType,
    addDraftItemRow,
    addCatalogItemToDraft,
    updateDraftItem,
    removeDraftItem,
    resetDraft,
    saveDraftToKhata,
    createInvoiceFromVoice,
    loadVoiceDraftIntoEditor,
    loadInvoiceIntoEditor,
    recordInvoicePayment,
    markInvoicePaid,
    deleteInvoice,
    printFormat,
    setPrintFormat,
    lastBackupAt,
    showBackupReminder,
    dismissBackupReminder,
    exportJsonBackup,
    parseBackupJson,
    restoreJsonBackup,
    exportKhataCsv,
    toasts,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
