import type {
  CurrencyCode,
  CustomerLedgerSummary,
  InvoiceCalculation,
  InvoiceDraft,
  InvoiceRecord,
  InvoiceStatus,
} from '@/types';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function deriveInvoiceStatus(grandTotal: number, paid: number): InvoiceStatus {
  const safeTotal = Math.max(0, Number(grandTotal) || 0);
  const safePaid = Math.max(0, Number(paid) || 0);
  const balanceDue = Math.max(0, safeTotal - safePaid);

  if (safeTotal > 0 && balanceDue <= 0) {
    return 'paid';
  }
  if (safePaid > 0 && balanceDue > 0) {
    return 'partial';
  }
  return 'unpaid';
}

export function calculateInvoice(draft: InvoiceDraft): InvoiceCalculation {
  const discountInput = Math.max(0, Number(draft.discount) || 0);
  const taxPercent = Math.max(0, Number(draft.taxPercent) || 0);
  const paid = Math.max(0, Number(draft.paid) || 0);

  let subtotal = 0;
  for (const item of draft.items) {
    subtotal += (Number(item.qty) || 0) * (Number(item.rate) || 0);
  }

  const discountAmount =
    draft.discountType === 'percent' ? (subtotal * discountInput) / 100 : discountInput;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const taxAmount = (afterDiscount * taxPercent) / 100;
  const grandTotal = Math.max(0, afterDiscount + taxAmount);
  const balanceDue = Math.max(0, grandTotal - paid);
  const status = deriveInvoiceStatus(grandTotal, paid);

  return {
    currency: draft.currency,
    subtotal,
    discountInput,
    discountType: draft.discountType,
    discountAmount,
    taxPercent,
    taxAmount,
    grandTotal,
    paid,
    balanceDue,
    status,
  };
}

export function formatMoney(amount: number, currency: CurrencyCode | string = 'PKR'): string {
  const num = Number(amount || 0);
  const formatted = num.toLocaleString('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${currency} ${formatted}`;
}

/**
 * Normalizes Pakistani & international phone strings for WhatsApp `wa.me` links:
 * - Strips spaces, dashes, brackets, and leading `+`
 * - Strips `00` international dialing prefix (e.g., `00923001234567` -> `923001234567`)
 * - Converts local PK mobiles `03XX...` -> `923XX...` and 10-digit `3XX...` -> `923XX...`
 * - Returns empty string if input is empty or too short (< 7 digits)
 */
export function normalizePakistaniPhone(phone: string): string {
  let digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';

  // Remove international 00 prefix (e.g. 00923001234567 -> 923001234567)
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // Local Pakistani mobile number: 03XXXXXXXXX (11 digits) -> 923XXXXXXXXX
  if (digits.startsWith('03') && digits.length >= 10 && digits.length <= 12) {
    digits = `92${digits.slice(1)}`;
  } else if (digits.startsWith('3') && digits.length === 10) {
    // 10-digit Pakistani mobile without leading 0 -> 923XXXXXXXXX
    digits = `92${digits}`;
  } else if (digits.startsWith('9203') && digits.length === 13) {
    // Common typo: +92 0300... -> 92300...
    digits = `92${digits.slice(3)}`;
  }

  // Reject obviously invalid short fragments so wa.me opens cleanly without broken targets
  if (digits.length < 7) return '';

  return digits;
}

export function cleanPhoneNumber(phone: string): string {
  return normalizePakistaniPhone(phone);
}

/**
 * Builds a clean WhatsApp share URL. When phone is missing or invalid, opens
 * `https://wa.me/?text=...` so the user can pick a recipient directly.
 */
export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizePakistaniPhone(phone);
  const encoded = encodeURIComponent(message);
  return normalized
    ? `https://wa.me/${normalized}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

/**
 * Auto-generates the next sequential invoice number in `HK-001`, `HK-002` format.
 * Safely coexists with legacy `INV-*` records while incrementing any existing `HK-*` numbers.
 */
export function generateNextInvoiceNumber(records: InvoiceRecord[]): string {
  let maxHkNum = 0;
  for (const rec of records) {
    const match = String(rec.invoiceNumber || '')
      .trim()
      .match(/^HK-(\d+)$/i);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxHkNum) maxHkNum = n;
    }
  }
  const nextNum = maxHkNum + 1;
  return `HK-${String(nextNum).padStart(3, '0')}`;
}

export function computeCurrencyTotals(
  records: InvoiceRecord[]
): {
  billed: Record<string, number>;
  received: Record<string, number>;
  pending: Record<string, number>;
} {
  const billed: Record<string, number> = {};
  const received: Record<string, number> = {};
  const pending: Record<string, number> = {};

  for (const rec of records) {
    const c = rec.currency || 'PKR';
    billed[c] = (billed[c] || 0) + (Number(rec.grandTotal) || 0);
    received[c] = (received[c] || 0) + (Number(rec.paid) || 0);
    pending[c] = (pending[c] || 0) + (Number(rec.balanceDue) || 0);
  }

  return { billed, received, pending };
}

/**
 * Groups invoices into party-wise customer ledgers by normalized phone
 * (falling back to lowercased trimmed customer name when phone is absent).
 */
export function groupCustomerLedgers(records: InvoiceRecord[]): CustomerLedgerSummary[] {
  const map = new Map<string, CustomerLedgerSummary>();

  for (const rec of records) {
    const normalizedPhone = normalizePakistaniPhone(rec.clientPhone);
    const trimmedName = (rec.clientName || '').trim();
    const key = normalizedPhone
      ? `phone:${normalizedPhone}`
      : `name:${trimmedName.toLowerCase() || 'unknown'}`;

    const currency = rec.currency || 'PKR';
    const grandTotal = Number(rec.grandTotal) || 0;
    const paid = Number(rec.paid) || 0;
    const balanceDue = Math.max(0, Number(rec.balanceDue) || 0);
    const isPending = rec.status !== 'paid' && balanceDue > 0;

    let entry = map.get(key);
    if (!entry) {
      entry = {
        key,
        clientName: trimmedName || '—',
        clientPhone: (rec.clientPhone || '').trim(),
        normalizedPhone,
        invoiceCount: 0,
        pendingCount: 0,
        lastDate: rec.date || '',
        billedByCurrency: {},
        receivedByCurrency: {},
        dueByCurrency: {},
        totalDueNumeric: 0,
        hasPending: false,
        invoices: [],
      };
      map.set(key, entry);
    }

    entry.invoiceCount += 1;
    if (isPending) {
      entry.pendingCount += 1;
      entry.hasPending = true;
    }
    if (rec.date && rec.date > entry.lastDate) {
      entry.lastDate = rec.date;
    }
    if (!entry.clientPhone && rec.clientPhone.trim()) {
      entry.clientPhone = rec.clientPhone.trim();
    }
    if (trimmedName && entry.clientName === '—') {
      entry.clientName = trimmedName;
    }

    entry.billedByCurrency[currency] = (entry.billedByCurrency[currency] || 0) + grandTotal;
    entry.receivedByCurrency[currency] = (entry.receivedByCurrency[currency] || 0) + paid;
    entry.dueByCurrency[currency] = (entry.dueByCurrency[currency] || 0) + balanceDue;
    entry.totalDueNumeric += balanceDue;
    entry.invoices.push(rec);
  }

  return Array.from(map.values()).sort((a, b) => {
    if (a.hasPending !== b.hasPending) return a.hasPending ? -1 : 1;
    if (b.totalDueNumeric !== a.totalDueNumeric) return b.totalDueNumeric - a.totalDueNumeric;
    return b.lastDate.localeCompare(a.lastDate);
  });
}

export function isBackupOverdue(
  invoiceCount: number,
  lastBackupAt: string | null,
  nowMs: number = Date.now()
): boolean {
  if (invoiceCount <= 0) return false;
  if (!lastBackupAt) return true;
  const parsed = Date.parse(lastBackupAt);
  if (Number.isNaN(parsed)) return true;
  return nowMs - parsed >= SEVEN_DAYS_MS;
}
