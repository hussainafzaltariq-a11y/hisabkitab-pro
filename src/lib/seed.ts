import type {
  BusinessMode,
  BusinessProfile,
  CatalogItem,
  CropSeasonId,
  CurrencyCode,
  InvoiceRecord,
  PaymentConfig,
  UnitKey,
} from '@/types';

export const MODE_UNITS: Record<BusinessMode, UnitKey[]> = {
  shop: ['kg', 'pcs', 'box', 'pack'],
  agri: ['bori', 'liter', 'bottle', 'acre'],
  freelancer: ['hrs', 'project', 'milestone', 'pcs'],
};

export const CURRENCIES: CurrencyCode[] = ['PKR', 'USD', 'AED', 'SAR', 'GBP'];

export const CROP_SEASONS: CropSeasonId[] = [
  'wheat_rabi_2026',
  'cotton_kharif_2026',
  'rice_kharif_2026',
  'sugarcane_2026',
  'maize_2026',
  'other',
];

export const DEFAULT_PROFILE: BusinessProfile = {
  name: 'المدینہ ٹریڈرز / Al-Madina Traders',
  phone: '0300-1234567',
  address: 'شاہ عالم مارکیٹ، لاہور',
  logoBase64: '',
  mode: 'shop',
  defaultCurrency: 'PKR',
  defaultCropSeason: 'wheat_rabi_2026',
  onboardingCompleted: false,
};

export const DEFAULT_PAYMENTS: PaymentConfig = {
  jc: { enabled: true, title: '', number: '' },
  ep: { enabled: false, title: '', number: '' },
  bank: { enabled: false, bankName: '', title: '', iban: '' },
};

export const DEFAULT_CATALOG: CatalogItem[] = [
  // Shop / Karyana items
  {
    id: 'cat-shop-sugar',
    mode: 'shop',
    nameUr: 'چینی (Sugar)',
    nameEn: 'Sugar',
    unit: 'kg',
    cashRate: 155,
  },
  {
    id: 'cat-shop-flour',
    mode: 'shop',
    nameUr: 'آٹا تھیلا (Flour 20kg)',
    nameEn: 'Wheat Flour (20kg Pack)',
    unit: 'pack',
    cashRate: 2150,
  },
  {
    id: 'cat-shop-oil',
    mode: 'shop',
    nameUr: 'کوکنگ آئل (1 لیٹر)',
    nameEn: 'Cooking Oil (1L Pack)',
    unit: 'pack',
    cashRate: 560,
  },
  {
    id: 'cat-shop-rice',
    mode: 'shop',
    nameUr: 'باسمتی چاول',
    nameEn: 'Super Basmati Rice',
    unit: 'kg',
    cashRate: 340,
  },
  {
    id: 'cat-shop-tea',
    mode: 'shop',
    nameUr: 'چائے پتی پیک',
    nameEn: 'Tea Pack (900g)',
    unit: 'pack',
    cashRate: 1680,
  },
  {
    id: 'cat-shop-box',
    mode: 'shop',
    nameUr: 'مشروبات کاٹن',
    nameEn: 'Beverage Carton',
    unit: 'box',
    cashRate: 1950,
  },

  // Zaraat Munshi (Agri-Dealer & Landlord) — Pakistani Agri Items with Cash vs. Harvest-Credit rates
  {
    id: 'cat-agri-dap',
    mode: 'agri',
    nameUr: 'ڈی اے پی کھاد (DAP)',
    nameEn: 'DAP Fertilizer',
    unit: 'bori',
    cashRate: 12400,
    creditRate: 13600,
  },
  {
    id: 'cat-agri-urea',
    mode: 'agri',
    nameUr: 'یوریا کھاد (Urea)',
    nameEn: 'Urea Fertilizer',
    unit: 'bori',
    cashRate: 4650,
    creditRate: 5150,
  },
  {
    id: 'cat-agri-np',
    mode: 'agri',
    nameUr: 'نائٹروفاس (Nitrophos)',
    nameEn: 'Nitrophos (NP)',
    unit: 'bori',
    cashRate: 7600,
    creditRate: 8400,
  },
  {
    id: 'cat-agri-potash',
    mode: 'agri',
    nameUr: 'پوٹاش / ایس او پی (Potash)',
    nameEn: 'Potash / SOP',
    unit: 'bori',
    cashRate: 14500,
    creditRate: 15900,
  },
  {
    id: 'cat-agri-diesel',
    mode: 'agri',
    nameUr: 'ڈیزل (ٹریکٹر / ٹیوب ویل)',
    nameEn: 'Diesel (Tractor / Tubewell)',
    unit: 'liter',
    cashRate: 265,
    creditRate: 290,
  },
  {
    id: 'cat-agri-seed',
    mode: 'agri',
    nameUr: 'تصدیق شدہ بیج (Seed)',
    nameEn: 'Certified Crop Seed',
    unit: 'bori',
    cashRate: 6400,
    creditRate: 7100,
  },
  {
    id: 'cat-agri-spray',
    mode: 'agri',
    nameUr: 'زرعی اسپرے / کیڑے مار دوائی',
    nameEn: 'Crop Pesticide Spray',
    unit: 'bottle',
    cashRate: 1850,
    creditRate: 2150,
  },

  // Freelancer / Agency services
  {
    id: 'cat-free-design',
    mode: 'freelancer',
    nameUr: 'یو آئی / یو ایکس ڈیزائن',
    nameEn: 'UI/UX Design',
    unit: 'project',
    cashRate: 350,
  },
  {
    id: 'cat-free-dev',
    mode: 'freelancer',
    nameUr: 'ویب ایپ ڈویلپمنٹ',
    nameEn: 'Full-Stack Web Development',
    unit: 'milestone',
    cashRate: 600,
  },
  {
    id: 'cat-free-consult',
    mode: 'freelancer',
    nameUr: 'ٹیکنیکل کنسلٹیشن',
    nameEn: 'Technical Consultation',
    unit: 'hrs',
    cashRate: 45,
  },
];

export function createSeedInvoices(): InvoiceRecord[] {
  const today = new Date().toISOString().split('T')[0];
  const nowIso = new Date().toISOString();

  return [
    {
      id: 'sample-1',
      invoiceNumber: 'HK-001',
      date: today,
      dueDate: '',
      clientName: 'احمد الیکٹرانکس (Ahmad Electronics)',
      clientPhone: '0300-1122334',
      clientAddress: 'ہال روڈ، لاہور',
      currency: 'PKR',
      mode: 'shop',
      agriRateType: 'cash',
      cropSeason: 'wheat_rabi_2026',
      items: [
        { id: 'item-s1-1', desc: 'LED Bulbs Pack (20 pcs)', unit: 'box', qty: 2, rate: 4500 },
        { id: 'item-s1-2', desc: 'Inverter UPS Installation', unit: 'pcs', qty: 1, rate: 16000 },
      ],
      discount: 0,
      discountType: 'fixed',
      taxPercent: 0,
      subtotal: 25000,
      discountAmount: 0,
      taxAmount: 0,
      grandTotal: 25000,
      paid: 10000,
      payments: [
        {
          id: 'pay-s1-1',
          amount: 10000,
          date: today,
          method: 'jazzcash',
          note: 'Advance',
        },
      ],
      balanceDue: 15000,
      note: '',
      status: 'partial',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'sample-2',
      invoiceNumber: 'HK-002',
      date: today,
      dueDate: '',
      clientName: 'Sarah Jenkins (UK Client)',
      clientPhone: '+44 7700 900123',
      clientAddress: 'London, UK',
      currency: 'USD',
      mode: 'freelancer',
      agriRateType: 'cash',
      cropSeason: 'wheat_rabi_2026',
      items: [
        { id: 'item-s2-1', desc: 'Landing Page UI/UX Design', unit: 'project', qty: 1, rate: 300 },
        { id: 'item-s2-2', desc: 'Responsive Next.js Implementation', unit: 'milestone', qty: 1, rate: 150 },
      ],
      discount: 0,
      discountType: 'fixed',
      taxPercent: 0,
      subtotal: 450,
      discountAmount: 0,
      taxAmount: 0,
      grandTotal: 450,
      paid: 450,
      payments: [
        {
          id: 'pay-s2-1',
          amount: 450,
          date: today,
          method: 'bank',
          note: 'Wire transfer',
        },
      ],
      balanceDue: 0,
      note: '',
      status: 'paid',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}
