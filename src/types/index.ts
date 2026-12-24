export type Language = 'ur' | 'en';

export type BusinessMode = 'shop' | 'agri' | 'freelancer';

export type CurrencyCode = 'PKR' | 'USD' | 'AED' | 'SAR' | 'GBP';

export type PrintFormat = 'a4' | 'thermal80';

export type AgriRateType = 'cash' | 'credit';

export type DiscountType = 'fixed' | 'percent';

export type InvoiceStatus = 'paid' | 'partial' | 'unpaid';

export type PaymentMethod = 'cash' | 'jazzcash' | 'easypaisa' | 'bank';

export type ActiveTab = 'invoice' | 'khata' | 'settings';

export type KhataFilter = 'all' | 'pending' | 'paid';

export type KhataSubTab = 'bills' | 'customers';

export type UnitKey =
  | 'kg'
  | 'pcs'
  | 'box'
  | 'pack'
  | 'bori'
  | 'liter'
  | 'bottle'
  | 'acre'
  | 'hrs'
  | 'project'
  | 'milestone';

export type CropSeasonId =
  | 'wheat_rabi_2026'
  | 'cotton_kharif_2026'
  | 'rice_kharif_2026'
  | 'sugarcane_2026'
  | 'maize_2026'
  | 'other';

export interface BusinessProfile {
  name: string;
  phone: string;
  address: string;
  logoBase64: string;
  mode: BusinessMode;
  defaultCurrency: CurrencyCode;
  defaultCropSeason: CropSeasonId;
  onboardingCompleted: boolean;
}

export interface WalletAccount {
  enabled: boolean;
  title: string;
  number: string;
}

export interface BankAccount {
  enabled: boolean;
  bankName: string;
  title: string;
  iban: string;
}

export interface PaymentConfig {
  jc: WalletAccount;
  ep: WalletAccount;
  bank: BankAccount;
}

export interface CatalogItem {
  id: string;
  mode: BusinessMode;
  nameUr: string;
  nameEn: string;
  unit: UnitKey;
  cashRate: number;
  /** Harvest-credit (Udhaar) rate used in 'agri' mode */
  creditRate?: number;
}

export interface InvoiceItem {
  id: string;
  catalogItemId?: string;
  desc: string;
  unit: UnitKey;
  qty: number;
  rate: number;
}

export interface InvoicePayment {
  id: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  note: string;
}

export interface InvoiceDraft {
  id?: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  currency: CurrencyCode;
  mode: BusinessMode;
  agriRateType: AgriRateType;
  cropSeason: CropSeasonId;
  items: InvoiceItem[];
  discount: number;
  discountType: DiscountType;
  taxPercent: number;
  paid: number;
  payments?: InvoicePayment[];
  note: string;
}

export interface InvoiceRecord extends InvoiceDraft {
  id: string;
  payments: InvoicePayment[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  grandTotal: number;
  balanceDue: number;
  status: InvoiceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceCalculation {
  currency: CurrencyCode;
  subtotal: number;
  discountInput: number;
  discountType: DiscountType;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  grandTotal: number;
  paid: number;
  balanceDue: number;
  status: InvoiceStatus;
}

export interface CustomerLedgerSummary {
  key: string;
  clientName: string;
  clientPhone: string;
  normalizedPhone: string;
  invoiceCount: number;
  pendingCount: number;
  lastDate: string;
  billedByCurrency: Record<string, number>;
  receivedByCurrency: Record<string, number>;
  dueByCurrency: Record<string, number>;
  totalDueNumeric: number;
  hasPending: boolean;
  invoices: InvoiceRecord[];
}

export interface BackupPayload {
  schemaVersion: number;
  exportedAt: string;
  app: 'hisabkitab-pro';
  data: {
    lang: Language;
    profile: BusinessProfile;
    payments: PaymentConfig;
    catalog: CatalogItem[];
    invoices: InvoiceRecord[];
    lastBackupAt?: string | null;
  };
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface AppPersistedState {
  lang: Language;
  profile: BusinessProfile;
  payments: PaymentConfig;
  catalog: CatalogItem[];
  invoices: InvoiceRecord[];
  lastBackupAt: string | null;
}

export type VoiceIntent = 'create_invoice' | 'record_payment' | 'unknown';

export type VoiceRateSource = 'spoken' | 'catalog' | 'missing';

export interface VoiceKhataItem {
  name: string;
  qty: number;
  unit: string;
  rate: number | null;
  rateSource: VoiceRateSource;
}

export interface VoiceKhataResponse {
  intent: VoiceIntent;
  transcript: string;
  summaryUrdu: string;
  summaryEnglish: string;
  customerName: string;
  matchedCustomerPhone: string | null;
  isCredit: boolean;
  cropSeason: string | null;
  items: VoiceKhataItem[];
  paidAmount: number;
  paymentMethod: PaymentMethod;
  notes: string | null;
  missingFields: string[];
}

export interface VoiceKhataApiError {
  error: string;
  errorUr: string;
  errorEn: string;
  code: string;
}
