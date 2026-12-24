import type {
  AgriRateType,
  BusinessMode,
  CropSeasonId,
  CurrencyCode,
  InvoiceCalculation,
  InvoiceItem,
  InvoiceRecord,
  Language,
  PaymentConfig,
  UnitKey,
} from '@/types';
import { formatMoney } from './calculations';

export interface TranslationDict {
  appName: string;
  appNameAgri: string;
  appTagline: string;
  appTaglineAgri: string;
  tabInvoice: string;
  tabKhata: string;
  tabSettings: string;
  langSwitchLabel: string;

  // Business Modes
  modeShopTitle: string;
  modeShopDesc: string;
  modeShopBadge: string;
  modeAgriTitle: string;
  modeAgriDesc: string;
  modeAgriBadge: string;
  modeFreelancerTitle: string;
  modeFreelancerDesc: string;
  modeFreelancerBadge: string;

  // Onboarding
  onboardingTitle: string;
  onboardingSubtitle: string;
  onboardingBizNameLabel: string;
  onboardingContinue: string;
  onboardingSkip: string;
  onboardingOfflineNote: string;

  // Invoice Builder
  createInvoiceTitle: string;
  createInvoiceSubtitle: string;
  btnNewInvoice: string;
  businessDetails: string;
  autoSavedBadge: string;
  logoTitle: string;
  logoHint: string;
  btnUploadLogo: string;
  btnRemoveLogo: string;
  labelBizName: string;
  phBizName: string;
  labelBizPhone: string;
  phBizPhone: string;
  labelBizAddress: string;
  phBizAddress: string;

  // Payment Methods
  paymentMethodsTitle: string;
  paymentMethodsTitleFreelancer: string;
  paymentMethodsSub: string;
  paymentJazzCash: string;
  paymentEasyPaisa: string;
  phAccTitle: string;
  phJazzCashNumber: string;
  phEasyPaisaNumber: string;
  bankAccountLabel: string;
  bankRecommendedBadge: string;
  phBankName: string;
  phBankIban: string;

  // Client & Invoice Meta
  clientInvoiceInfo: string;
  labelInvoiceNo: string;
  labelCurrency: string;
  labelDate: string;
  labelDueDate: string;
  labelClientName: string;
  phClientName: string;
  phClientNameAgri: string;
  labelClientPhone: string;
  phClientPhone: string;
  labelClientAddress: string;
  phClientAddress: string;
  labelCropSeason: string;
  labelAgriPricingMode: string;
  agriRateCash: string;
  agriRateCredit: string;
  agriRateCashHint: string;
  agriRateCreditHint: string;

  // Quick Catalog
  quickCatalogTitle: string;
  quickCatalogSubtitle: string;
  quickCatalogAgriHint: string;
  btnManageCatalog: string;

  // Line Items
  itemsTitle: string;
  btnAddItem: string;
  phItemDesc: string;
  labelUnit: string;
  phQty: string;
  phRate: string;
  btnRemoveRow: string;

  // Totals & Actions
  totalsPaymentTitle: string;
  labelDiscount: string;
  discountFixedOption: string;
  discountPercentOption: string;
  labelTax: string;
  labelPaid: string;
  labelFooterNote: string;
  phFooterNote: string;
  btnSaveKhata: string;
  btnSendWhatsApp: string;
  btnDownloadPDF: string;
  btnPrint: string;
  btnPrintA4: string;
  btnPrintThermal: string;

  // Live Preview
  livePreviewLabel: string;
  previewFormatA4: string;
  previewFormatThermal: string;
  invoiceWord: string;
  receiptWord: string;
  previewDateLabel: string;
  previewDueDateLabel: string;
  previewSeasonLabel: string;
  previewPricingLabel: string;
  billToLabel: string;
  balanceDueLabel: string;
  colItem: string;
  colQty: string;
  colRate: string;
  colTotal: string;
  subtotalLabel: string;
  discountLabel: string;
  taxLabel: string;
  grandTotalLabel: string;
  paidAmountLabel: string;
  balanceDueShort: string;
  previewPaymentHeading: string;
  thankYouNote: string;
  poweredByText: string;

  // Status
  statusPaid: string;
  statusPartial: string;
  statusUnpaid: string;

  // Khata
  summaryBilled: string;
  summaryReceived: string;
  summaryPending: string;
  phSearchKhata: string;
  filterAll: string;
  filterPending: string;
  filterPaid: string;
  filterAllSeasons: string;
  khataTabBills: string;
  khataTabCustomers: string;
  thInvoice: string;
  thClient: string;
  thTotal: string;
  thPaid: string;
  thDue: string;
  thStatus: string;
  thActions: string;
  emptyKhata: string;
  emptyCustomers: string;
  btnMarkPaid: string;
  btnRecordPayment: string;
  btnReminder: string;
  btnView: string;
  btnDelete: string;

  // Partial Payments (Wasooli) Modal
  wasooliModalTitle: string;
  wasooliSubtitle: string;
  wasooliAmountLabel: string;
  wasooliMethodLabel: string;
  wasooliDateLabel: string;
  wasooliNoteLabel: string;
  phWasooliNote: string;
  wasooliSaveBtn: string;
  wasooliHistoryTitle: string;
  wasooliNoHistory: string;
  wasooliQuickFull: string;
  wasooliQuickHalf: string;
  paymentMethodCash: string;
  paymentMethodJazzCash: string;
  paymentMethodEasyPaisa: string;
  paymentMethodBank: string;
  wasooliPreviewCount: string;

  // Customer Ledger
  customerBillsCount: string;
  customerPendingCount: string;
  customerTotalBilled: string;
  customerTotalReceived: string;
  customerNetDue: string;
  btnCustomerRemind: string;
  btnShowBills: string;
  btnHideBills: string;

  // 7-Day Backup Reminder
  backupReminderTitle: string;
  backupReminderDesc: string;
  backupReminderCta: string;
  backupReminderDismiss: string;
  lastBackupLabel: string;
  lastBackupNever: string;

  // Voice Khata Agent (وائس منشی)
  voiceFabLabel: string;
  voiceModalTitle: string;
  voiceModalSubtitle: string;
  voiceTapToSpeak: string;
  voiceListening: string;
  voiceExampleHintShop: string;
  voiceExampleHintAgri: string;
  voiceExampleHintFreelancer: string;
  voiceStopAndAnalyze: string;
  voiceProcessing: string;
  voiceProcessingHint: string;
  voiceRecordAgain: string;
  voiceOfflineError: string;
  voiceMicDenied: string;
  voiceMicUnsupported: string;
  voiceGenericError: string;
  voiceTranscriptLabel: string;
  voiceSummaryLabel: string;
  voiceReviewTitle: string;
  voiceReviewNotice: string;
  voiceIntentInvoice: string;
  voiceIntentPayment: string;
  voiceIntentUnknown: string;
  voiceUnknownDesc: string;
  voiceRateMissingBadge: string;
  voiceRateCatalogBadge: string;
  voiceRateSpokenBadge: string;
  voiceMissingRateWarning: string;
  voiceCreditBadge: string;
  voiceCashBadge: string;
  voiceSaveAndWhatsApp: string;
  voiceSaveOnly: string;
  voiceEditInBuilder: string;
  voiceSelectOpenBill: string;
  voiceNoOpenBills: string;
  voiceConfirmWasooliWhatsApp: string;
  voiceConfirmWasooliOnly: string;
  voiceContinueManually: string;
  voiceMaxDurationHint: string;
  toastVoiceDraftLoaded: string;
  toastVoiceInvoiceSaved: string;

  // Settings
  settingsTitle: string;
  settingsSubtitle: string;
  settingsModeTitle: string;
  settingsModeSub: string;
  settingsCatalogTitle: string;
  settingsCatalogSub: string;
  catalogNameUr: string;
  catalogNameEn: string;
  catalogUnit: string;
  catalogRate: string;
  catalogCashRate: string;
  catalogCreditRate: string;
  btnAddCatalogItem: string;
  btnResetCatalog: string;
  settingsDataTitle: string;
  settingsDataSub: string;
  btnExportJson: string;
  btnImportJson: string;
  btnExportCsv: string;
  dataOfflineBadge: string;
  restoreModalTitle: string;
  restoreModalDesc: string;
  btnConfirmRestore: string;

  // Modals
  deleteModalTitle: string;
  deleteModalDesc: string;
  btnCancel: string;
  btnConfirmDelete: string;

  // Toasts
  toastSaved: string;
  toastMarkedPaid: string;
  toastPaymentRecorded: string;
  toastPaymentInvalidAmount: string;
  toastDeleted: string;
  toastPDF: string;
  toastLoaded: string;
  toastLogoSaved: string;
  toastLogoRemoved: string;
  toastLogoError: string;
  toastNeedClient: string;
  toastNeedPhone: string;
  toastModeChanged: string;
  toastCatalogAdded: string;
  toastCatalogRemoved: string;
  toastCatalogReset: string;
  toastBackupExported: string;
  toastBackupRestored: string;
  toastBackupInvalid: string;
  toastCsvExported: string;
  toastItemAddedToBill: string;
  toastNewInvoice: string;
  defaultBizName: string;

  // Currencies
  currencies: Record<CurrencyCode, string>;
  // Units
  units: Record<UnitKey, string>;
  // Crop Seasons
  cropSeasons: Record<CropSeasonId, string>;
}

export const i18n: Record<Language, TranslationDict> = {
  ur: {
    appName: 'حساب کتاب',
    appNameAgri: 'زراعت منشی — حساب کتاب',
    appTagline: 'اسمارٹ انوائس اور کھاتہ سسٹم',
    appTaglineAgri: 'زرعی ڈیلر اور زمیندار کھاتہ سسٹم',
    tabInvoice: 'انوائس بنائیں',
    tabKhata: 'کھاتہ / ریکارڈ',
    tabSettings: 'سیٹنگز',
    langSwitchLabel: 'English',

    modeShopTitle: 'جنرل شاپ (کریانہ / ریٹیل)',
    modeShopDesc: 'فوری ٹیپ آئٹم کیٹلاگ، کلو/پیس/باکس یونٹس، اور 80mm تھرمل رسید + A4 پرنٹ۔',
    modeShopBadge: 'دکان / ریٹیل',
    modeAgriTitle: 'زراعت منشی (زرعی ڈیلر / زمیندار)',
    modeAgriDesc: 'بوری/لیٹر/بوتل/ایکڑ یونٹس، نقد بمقابلہ فصل ادھار ریٹ، اور فصل سیزن ٹیگز۔',
    modeAgriBadge: 'زراعت منشی',
    modeFreelancerTitle: 'فری لانسر / ایجنسی',
    modeFreelancerDesc: 'ملٹی کرنسی (PKR, USD, AED, SAR, GBP)، بینک/IBAN فوکس، اور پروفیشنل A4 انوائس۔',
    modeFreelancerBadge: 'فری لانسر',

    onboardingTitle: 'اپنا کاروباری موڈ منتخب کریں',
    onboardingSubtitle: 'آپ کی ضرورت کے مطابق انوائس، یونٹس اور پرنٹ لے آؤٹ خودکار سیٹ ہو جائے گا۔ آپ اسے کسی بھی وقت سیٹنگز سے بدل سکتے ہیں۔',
    onboardingBizNameLabel: 'کاروبار / دکان کا نام (اختیاری)',
    onboardingContinue: 'شروع کریں',
    onboardingSkip: 'ابھی چھوڑیں',
    onboardingOfflineNote: '100% آف لائن محفوظ — بغیر لاگ اِن کے فوری استعمال کریں',

    createInvoiceTitle: 'نئی انوائس تیار کریں',
    createInvoiceSubtitle: 'تفصیلات درج کریں اور فوری PDF، تھرمل رسید یا واٹس ایپ بل بنائیں',
    btnNewInvoice: 'نیا بل',
    businessDetails: 'کاروبار / دکان کی تفصیلات اور لوگو',
    autoSavedBadge: 'خودکار محفوظ',
    logoTitle: 'کاروبار کا لوگو (اختیاری)',
    logoHint: 'PNG یا JPG — خودکار کمپریس ہو کر انوائس اور PDF پر نظر آئے گا',
    btnUploadLogo: 'لوگو اپ لوڈ کریں',
    btnRemoveLogo: 'ہٹائیں',
    labelBizName: 'کاروبار / دکان / فری لانسر کا نام',
    phBizName: 'مثلاً: المدینہ ٹریڈرز یا چوہدری ایگری سروسز',
    labelBizPhone: 'فون نمبر',
    phBizPhone: '0300-1234567',
    labelBizAddress: 'پتہ / ٹیگ لائن',
    phBizAddress: 'مین مارکیٹ، لاہور',

    paymentMethodsTitle: 'ادائیگی کی تفصیلات (JazzCash / EasyPaisa / بینک)',
    paymentMethodsTitleFreelancer: 'بینک اکاؤنٹ / IBAN اور ادائیگی کی تفصیلات',
    paymentMethodsSub: 'انوائس، PDF اور واٹس ایپ میسج میں خودکار شامل ہوں گی',
    paymentJazzCash: 'JazzCash',
    paymentEasyPaisa: 'EasyPaisa',
    phAccTitle: 'اکاؤنٹ ٹائٹل (نام)',
    phJazzCashNumber: '0300-1234567',
    phEasyPaisaNumber: '0345-1234567',
    bankAccountLabel: 'بینک اکاؤنٹ / IBAN (Bank Transfer)',
    bankRecommendedBadge: 'فری لانسر کے لیے تجویز کردہ',
    phBankName: 'بینک کا نام (مثلاً: میزان بینک / HBL / SadaPay)',
    phBankIban: 'Account # or IBAN (PK00MEZN000...)',

    clientInvoiceInfo: 'کلائنٹ اور انوائس کی معلومات',
    labelInvoiceNo: 'انوائس نمبر',
    labelCurrency: 'کرنسی',
    labelDate: 'انوائس کی تاریخ',
    labelDueDate: 'آخری تاریخ (Due Date)',
    labelClientName: 'کلائنٹ / گاہک کا نام',
    phClientName: 'گاہک کا نام لکھیں',
    phClientNameAgri: 'کسان / زمیندار کا نام لکھیں',
    labelClientPhone: 'واٹس ایپ نمبر (+92 کے ساتھ)',
    phClientPhone: '923001234567',
    labelClientAddress: 'پتہ / چک / گاؤں یا نوٹ (اختیاری)',
    phClientAddress: 'مثلاً: گلبرگ، لاہور یا چک 45',
    labelCropSeason: 'فصل کا سیزن',
    labelAgriPricingMode: 'ریٹ کی قسم',
    agriRateCash: 'نقد (Cash)',
    agriRateCredit: 'فصل ادھار (Harvest Credit)',
    agriRateCashHint: 'کیٹلاگ سے نقد ریٹ لگے گا',
    agriRateCreditHint: 'کیٹلاگ سے فصل ادھار ریٹ لگے گا',

    quickCatalogTitle: 'فوری آئٹم شامل کریں',
    quickCatalogSubtitle: 'بل میں شامل کرنے کے لیے ٹیپ کریں',
    quickCatalogAgriHint: 'منتخب ریٹ خودکار لاگو ہوگا',
    btnManageCatalog: 'کیٹلاگ ایڈٹ کریں',

    itemsTitle: 'اشیاء / سروسز کی تفصیل',
    btnAddItem: 'آئٹم شامل کریں',
    phItemDesc: 'آئٹم یا سروس کا نام',
    labelUnit: 'یونٹ',
    phQty: 'تعداد',
    phRate: 'ریٹ',
    btnRemoveRow: 'حذف کریں',

    totalsPaymentTitle: 'حساب اور ادائیگی',
    labelDiscount: 'رعایت / ڈسکاؤنٹ',
    discountFixedOption: 'رقم',
    discountPercentOption: '%',
    labelTax: 'ٹیکس / GST (%)',
    labelPaid: 'وصول شدہ رقم (Paid)',
    labelFooterNote: 'فوٹر نوٹ / شکریہ کا پیغام (اختیاری)',
    phFooterNote: 'آپ کے اعتماد کا شکریہ! براہ کرم وقت پر ادائیگی کریں۔',
    btnSaveKhata: 'کھاتہ میں محفوظ کریں',
    btnSendWhatsApp: 'واٹس ایپ پر بھیجیں',
    btnDownloadPDF: 'PDF ڈاؤن لوڈ کریں',
    btnPrint: 'پرنٹ کریں',
    btnPrintA4: 'A4 پرنٹ',
    btnPrintThermal: '80mm رسید پرنٹ',

    livePreviewLabel: 'لائیو انوائس پری ویو',
    previewFormatA4: 'A4 انوائس',
    previewFormatThermal: '80mm تھرمل رسید',
    invoiceWord: 'انوائس / INVOICE',
    receiptWord: 'کیش رسید / RECEIPT',
    previewDateLabel: 'تاریخ:',
    previewDueDateLabel: 'آخری تاریخ:',
    previewSeasonLabel: 'فصل سیزن:',
    previewPricingLabel: 'ریٹ:',
    billToLabel: 'بل بنام (Bill To)',
    balanceDueLabel: 'بقایا رقم (Balance Due)',
    colItem: 'تفصیل',
    colQty: 'تعداد',
    colRate: 'ریٹ',
    colTotal: 'رقم',
    subtotalLabel: 'ذیلی کل (Subtotal)',
    discountLabel: 'رعایت (Discount)',
    taxLabel: 'ٹیکس',
    grandTotalLabel: 'کل رقم (Grand Total)',
    paidAmountLabel: 'وصول شدہ (Paid)',
    balanceDueShort: 'بقایا (Due)',
    previewPaymentHeading: 'ادائیگی کی تفصیلات (Payment Details)',
    thankYouNote: 'آپ کے اعتماد کا شکریہ!',
    poweredByText: 'Powered by HisabKitab',

    statusPaid: 'ادا شدہ',
    statusPartial: 'جزوی ادا شدہ',
    statusUnpaid: 'بقایا / ادھار',

    summaryBilled: 'کل بلنگ (Total Billed)',
    summaryReceived: 'وصول شدہ (Received)',
    summaryPending: 'کل بقایا / ادھار (Pending)',
    phSearchKhata: 'کلائنٹ کا نام یا انوائس نمبر تلاش کریں...',
    filterAll: 'سب',
    filterPending: 'بقایا (Pending)',
    filterPaid: 'ادا شدہ (Paid)',
    filterAllSeasons: 'تمام فصلیں',
    khataTabBills: 'تمام بل',
    khataTabCustomers: 'کھاتہ دار / گاہک',
    thInvoice: 'انوائس / تاریخ',
    thClient: 'کلائنٹ',
    thTotal: 'کل رقم',
    thPaid: 'وصولی',
    thDue: 'بقایا',
    thStatus: 'اسٹیٹس',
    thActions: 'ایکشنز',
    emptyKhata: 'کوئی ریکارڈ نہیں ملا۔ نئی انوائس بنا کر کھاتہ میں محفوظ کریں۔',
    emptyCustomers: 'کوئی کھاتہ دار نہیں ملا۔',
    btnMarkPaid: 'مکمل ادا',
    btnRecordPayment: 'وصولی درج کریں',
    btnReminder: 'ریمائنڈر',
    btnView: 'دیکھیں',
    btnDelete: 'حذف',

    wasooliModalTitle: 'وصولی درج کریں (Wasooli)',
    wasooliSubtitle: 'جزوی یا مکمل ادائیگی شامل کریں — بقایا اور اسٹیٹس خودکار اپڈیٹ ہوگا',
    wasooliAmountLabel: 'وصول شدہ رقم',
    wasooliMethodLabel: 'ادائیگی کا طریقہ',
    wasooliDateLabel: 'تاریخ',
    wasooliNoteLabel: 'نوٹ / حوالہ (اختیاری)',
    phWasooliNote: 'مثلاً: کیش وصول، ٹرانزیکشن آئی ڈی یا رسید نمبر',
    wasooliSaveBtn: 'وصولی محفوظ کریں',
    wasooliHistoryTitle: 'گزشتہ وصولیوں کا ریکارڈ',
    wasooliNoHistory: 'ابھی تک کوئی وصولی درج نہیں ہوئی۔',
    wasooliQuickFull: 'پورا بقایا',
    wasooliQuickHalf: 'نصف رقم',
    paymentMethodCash: 'نقد (Cash)',
    paymentMethodJazzCash: 'JazzCash',
    paymentMethodEasyPaisa: 'EasyPaisa',
    paymentMethodBank: 'بینک (Bank)',
    wasooliPreviewCount: 'وصولیاں',

    customerBillsCount: 'کل بل',
    customerPendingCount: 'بقایا بل',
    customerTotalBilled: 'کل بلنگ',
    customerTotalReceived: 'کل وصولی',
    customerNetDue: 'خالص بقایا',
    btnCustomerRemind: 'واٹس ایپ کھاتہ یاد دہانی',
    btnShowBills: 'بل دیکھیں',
    btnHideBills: 'بل چھپائیں',

    backupReminderTitle: 'ڈیٹا بیک اپ کی یاد دہانی',
    backupReminderDesc: 'گزشتہ 7 دنوں میں کوئی بیک اپ ڈاؤن لوڈ نہیں ہوا۔ اپنے کھاتہ کو محفوظ رکھنے کے لیے JSON بیک اپ محفوظ کر لیں۔',
    backupReminderCta: 'ابھی بیک اپ ڈاؤن لوڈ کریں',
    backupReminderDismiss: 'بند کریں',
    lastBackupLabel: 'آخری بیک اپ:',
    lastBackupNever: 'ابھی تک نہیں لیا گیا',

    voiceFabLabel: 'بول کر بل بنائیں',
    voiceModalTitle: 'وائس منشی — بول کر کھاتہ درج کریں',
    voiceModalSubtitle: 'اردو، پنجابی یا انگریزی میں بل یا وصولی بولیں — تصدیق کے بعد محفوظ ہوگا',
    voiceTapToSpeak: 'بولنے کے لیے مائیک دبائیں',
    voiceListening: 'آپ کی آواز ریکارڈ ہو رہی ہے...',
    voiceExampleHintShop: 'مثال: "احمد کا بل، 5 کلو چینی اور 2 پیک کوکنگ آئل، 1000 نقد دیے"',
    voiceExampleHintAgri: 'مثال: "حاجی اکرم کا کھاتہ، 5 بوری ڈی اے پی فصل ادھار، 5000 نقد دیے"',
    voiceExampleHintFreelancer: 'مثال: "سارہ کے لیے ویب ڈیزائن پروجیکٹ 300 ڈالر، 150 بینک میں وصول"',
    voiceStopAndAnalyze: 'روکیں اور سمجھیں',
    voiceProcessing: 'وائس منشی آپ کا بیان سمجھ رہا ہے...',
    voiceProcessingHint: 'آئٹمز، ریٹ اور کھاتہ دار کی تفصیل تیار کی جا رہی ہے',
    voiceRecordAgain: 'دوبارہ بولیں',
    voiceOfflineError: 'وائس ایجنٹ کے لیے انٹرنیٹ درکار ہے۔ آپ آف لائن مینول بلنگ جاری رکھ سکتے ہیں۔',
    voiceMicDenied: 'مائیکروفون کی اجازت نہیں ملی۔ براہ کرم براؤزر سیٹنگز میں مائیک فعال کریں۔',
    voiceMicUnsupported: 'اس براؤزر میں وائس ریکارڈنگ سپورٹ نہیں ہے۔',
    voiceGenericError: 'آواز سمجھنے میں مسئلہ آیا۔ براہ کرم دوبارہ کوشش کریں یا مینول درج کریں۔',
    voiceTranscriptLabel: 'آپ نے فرمایا (Transcript)',
    voiceSummaryLabel: 'خلاصہ',
    voiceReviewTitle: 'محفوظ کرنے سے پہلے تصدیق کریں',
    voiceReviewNotice: 'کوئی بھی بل یا واٹس ایپ آپ کی تصدیق کے بغیر محفوظ یا ارسال نہیں ہوتا۔',
    voiceIntentInvoice: 'نیا بل / انوائس',
    voiceIntentPayment: 'وصولی (Payment)',
    voiceIntentUnknown: 'وضاحت درکار ہے',
    voiceUnknownDesc: 'معذرت، بل یا وصولی کی واضح تفصیل نہیں ملی۔ براہ کرم دوبارہ بولیں یا مینول بل بنائیں۔',
    voiceRateMissingBadge: 'ریٹ درج کریں',
    voiceRateCatalogBadge: 'کیٹلاگ ریٹ',
    voiceRateSpokenBadge: 'بولا گیا ریٹ',
    voiceMissingRateWarning: 'جن آئٹمز کا ریٹ غائب ہے وہ پیلے رنگ میں نمایاں ہیں — محفوظ کرنے سے پہلے ریٹ درج کریں۔',
    voiceCreditBadge: 'ادھار / فصل کریڈٹ',
    voiceCashBadge: 'نقد (Cash)',
    voiceSaveAndWhatsApp: 'محفوظ کریں اور واٹس ایپ بھیجیں',
    voiceSaveOnly: 'صرف کھاتہ محفوظ کریں',
    voiceEditInBuilder: 'بل ایڈیٹر میں کھولیں',
    voiceSelectOpenBill: 'وصولی کے لیے بقایا بل منتخب کریں',
    voiceNoOpenBills: 'اس وقت کوئی بقایا (ادھار) بل موجود نہیں۔',
    voiceConfirmWasooliWhatsApp: 'وصولی محفوظ کریں اور واٹس ایپ رسید بھیجیں',
    voiceConfirmWasooliOnly: 'صرف وصولی محفوظ کریں',
    voiceContinueManually: 'مینول بل جاری رکھیں',
    voiceMaxDurationHint: 'زیادہ سے زیادہ 30 سیکنڈ',
    toastVoiceDraftLoaded: 'وائس بل ایڈیٹر میں لوڈ ہو گیا — اب مزید تبدیلی یا PDF بنائیں۔',
    toastVoiceInvoiceSaved: 'وائس انوائس کھاتہ میں محفوظ ہو گئی!',

    settingsTitle: 'سیٹنگز اور کاروباری موڈ',
    settingsSubtitle: 'موڈ، کیٹلاگ، ادائیگی کی تفصیلات اور ڈیٹا بیک اپ کا انتظام کریں',
    settingsModeTitle: 'کاروباری موڈ سوئچر',
    settingsModeSub: 'اپنے کاروبار کے مطابق فیچرز اور یونٹس فعال کریں',
    settingsCatalogTitle: 'آئٹم / سروس کیٹلاگ',
    settingsCatalogSub: 'فوری بلنگ کے لیے آئٹمز اور ریٹس شامل یا تبدیل کریں',
    catalogNameUr: 'اردو نام',
    catalogNameEn: 'انگریزی نام',
    catalogUnit: 'یونٹ',
    catalogRate: 'ریٹ',
    catalogCashRate: 'نقد ریٹ',
    catalogCreditRate: 'فصل ادھار ریٹ',
    btnAddCatalogItem: 'نیا آئٹم محفوظ کریں',
    btnResetCatalog: 'ڈیفالٹ بحال کریں',
    settingsDataTitle: 'ڈیٹا بیک اپ، ریسٹور اور ایکسپورٹ',
    settingsDataSub: 'اپنے کھاتہ اور کاروباری ڈیٹا کو محفوظ رکھیں تاکہ کبھی ضائع نہ ہو',
    btnExportJson: 'JSON بیک اپ ڈاؤن لوڈ',
    btnImportJson: 'JSON بیک اپ ریسٹور',
    btnExportCsv: 'کھاتہ CSV ایکسپورٹ (Excel)',
    dataOfflineBadge: 'آف لائن لوکل اسٹوریج فعال',
    restoreModalTitle: 'بیک اپ ریسٹور کریں؟',
    restoreModalDesc: 'یہ موجودہ مقامی ڈیٹا کو منتخب بیک اپ فائل سے تبدیل کر دے گا۔ کیا آپ جاری رکھنا چاہتے ہیں؟',
    btnConfirmRestore: 'جی ہاں، ریسٹور کریں',

    deleteModalTitle: 'ریکارڈ حذف کریں؟',
    deleteModalDesc: 'کیا آپ واقعی اس انوائس کو کھاتہ سے مستقل طور پر ختم کرنا چاہتے ہیں؟',
    btnCancel: 'منسوخ کریں',
    btnConfirmDelete: 'جی ہاں، حذف کریں',

    toastSaved: 'انوائس کھاتہ میں محفوظ ہو گئی!',
    toastMarkedPaid: 'ادائیگی مکمل کے طور پر اپڈیٹ کر دی گئی!',
    toastPaymentRecorded: 'وصولی کامیابی سے درج ہو گئی!',
    toastPaymentInvalidAmount: 'براہ کرم درست وصولی رقم درج کریں۔',
    toastDeleted: 'ریکارڈ کھاتہ سے حذف کر دیا گیا۔',
    toastPDF: 'PDF فائل تیار ہو رہی ہے...',
    toastLoaded: 'انوائس ایڈیٹر میں لوڈ ہو گئی۔',
    toastLogoSaved: 'لوگو کمپریس ہو کر محفوظ ہو گیا!',
    toastLogoRemoved: 'لوگو ہٹا دیا گیا۔',
    toastLogoError: 'لوگو اپ لوڈ کرنے میں مسئلہ آیا۔ براہ کرم درست تصویر منتخب کریں۔',
    toastNeedClient: 'براہ کرم پہلے کلائنٹ کا نام درج کریں۔',
    toastNeedPhone: 'واٹس ایپ کے لیے کلائنٹ کا نمبر درج کریں۔',
    toastModeChanged: 'کاروباری موڈ تبدیل کر دیا گیا!',
    toastCatalogAdded: 'نیا آئٹم کیٹلاگ میں شامل ہو گیا!',
    toastCatalogRemoved: 'آئٹم کیٹلاگ سے ہٹا دیا گیا۔',
    toastCatalogReset: 'کیٹلاگ ڈیفالٹ آئٹمز پر بحال ہو گیا۔',
    toastBackupExported: 'JSON بیک اپ فائل ڈاؤن لوڈ ہو گئی!',
    toastBackupRestored: 'بیک اپ کامیابی سے ریسٹور ہو گیا!',
    toastBackupInvalid: 'غلط بیک اپ فائل۔ براہ کرم درست HisabKitab JSON فائل منتخب کریں۔',
    toastCsvExported: 'CSV فائل ڈاؤن لوڈ ہو گئی!',
    toastItemAddedToBill: 'آئٹم بل میں شامل ہو گیا',
    toastNewInvoice: 'نیا بل تیار ہے',
    defaultBizName: 'میرا کاروبار',

    currencies: {
      PKR: 'PKR (Rs.) — پاکستانی روپیہ',
      USD: 'USD ($) — US Dollar',
      AED: 'AED — UAE Dirham',
      SAR: 'SAR — Saudi Riyal',
      GBP: 'GBP (£) — British Pound',
    },
    units: {
      kg: 'کلو (kg)',
      pcs: 'عدد (pcs)',
      box: 'باکس (box)',
      pack: 'پیک (pack)',
      bori: 'بوری (Bori)',
      liter: 'لیٹر (Liter)',
      bottle: 'بوتل (Bottle)',
      acre: 'ایکڑ (Acre)',
      hrs: 'گھنٹے (hrs)',
      project: 'پروجیکٹ',
      milestone: 'مائل اسٹون',
    },
    cropSeasons: {
      wheat_rabi_2026: 'گندم ربیع 2026',
      cotton_kharif_2026: 'کپاس خریف 2026',
      rice_kharif_2026: 'چاول خریف 2026',
      sugarcane_2026: 'گنا 2026',
      maize_2026: 'مکئی 2026',
      other: 'دیگر فصل',
    },
  },
  en: {
    appName: 'HisabKitab',
    appNameAgri: 'Zaraat Munshi — HisabKitab',
    appTagline: 'Smart Invoice & Khata Ledger',
    appTaglineAgri: 'Agri-Dealer & Landlord Khata System',
    tabInvoice: 'Create Invoice',
    tabKhata: 'Khata / Ledger',
    tabSettings: 'Settings',
    langSwitchLabel: 'اردو',

    modeShopTitle: 'General Shop (Karyana / Retail)',
    modeShopDesc: 'Quick tap-to-add item catalog, kg/pcs/box/pack units, and 80mm thermal receipt + A4 print.',
    modeShopBadge: 'General Shop',
    modeAgriTitle: 'Zaraat Munshi (Agri-Dealer & Landlord)',
    modeAgriDesc: 'Bori/Liter/Bottle/Acre units, Cash vs. Harvest-Credit dual pricing, and Crop Season tags.',
    modeAgriBadge: 'Zaraat Munshi',
    modeFreelancerTitle: 'Freelancer / Agency',
    modeFreelancerDesc: 'Multi-currency (PKR, USD, AED, SAR, GBP), Bank/IBAN focus, and clean A4 layout.',
    modeFreelancerBadge: 'Freelancer',

    onboardingTitle: 'Choose Your Business Mode',
    onboardingSubtitle: 'Tailors units, pricing, and invoice layout to your workflow. You can switch anytime in Settings.',
    onboardingBizNameLabel: 'Business / Shop Name (Optional)',
    onboardingContinue: 'Get Started',
    onboardingSkip: 'Skip for now',
    onboardingOfflineNote: '100% Offline-First — No login required to start billing',

    createInvoiceTitle: 'Create New Invoice',
    createInvoiceSubtitle: 'Fill in details to generate instant PDF, thermal receipt, or WhatsApp bill',
    btnNewInvoice: 'New Bill',
    businessDetails: 'Business Profile & Logo',
    autoSavedBadge: 'Auto-saved',
    logoTitle: 'Business Logo (Optional)',
    logoHint: 'PNG or JPG — auto-compressed (max 240px) for invoice & PDF',
    btnUploadLogo: 'Upload Logo',
    btnRemoveLogo: 'Remove',
    labelBizName: 'Business / Shop / Freelancer Name',
    phBizName: 'e.g. Al-Madina Traders or Chaudhry Agri Services',
    labelBizPhone: 'Phone Number',
    phBizPhone: '0300-1234567',
    labelBizAddress: 'Address / Tagline',
    phBizAddress: 'Main Market, Lahore',

    paymentMethodsTitle: 'Payment Details (JazzCash / EasyPaisa / Bank)',
    paymentMethodsTitleFreelancer: 'Bank Account / IBAN & Payment Details',
    paymentMethodsSub: 'Automatically included in Invoice, PDF & WhatsApp messages',
    paymentJazzCash: 'JazzCash',
    paymentEasyPaisa: 'EasyPaisa',
    phAccTitle: 'Account Title',
    phJazzCashNumber: '0300-1234567',
    phEasyPaisaNumber: '0345-1234567',
    bankAccountLabel: 'Bank Account / IBAN (Bank Transfer)',
    bankRecommendedBadge: 'Recommended for Freelancers',
    phBankName: 'Bank Name (e.g. Meezan Bank / HBL / Wise)',
    phBankIban: 'Account # or IBAN (PK00MEZN000...)',

    clientInvoiceInfo: 'Client & Invoice Information',
    labelInvoiceNo: 'Invoice #',
    labelCurrency: 'Currency',
    labelDate: 'Invoice Date',
    labelDueDate: 'Due Date',
    labelClientName: 'Client / Customer Name',
    phClientName: 'Enter client name',
    phClientNameAgri: 'Enter farmer / landlord name',
    labelClientPhone: 'WhatsApp Number (with +92)',
    phClientPhone: '923001234567',
    labelClientAddress: 'Address / Chak / Village or Note (Optional)',
    phClientAddress: 'e.g. Gulberg, Lahore or Chak 45',
    labelCropSeason: 'Crop Season',
    labelAgriPricingMode: 'Rate Mode',
    agriRateCash: 'Cash Rate',
    agriRateCredit: 'Harvest Credit (Udhaar)',
    agriRateCashHint: 'Uses Cash rate from catalog',
    agriRateCreditHint: 'Uses Harvest-Credit rate from catalog',

    quickCatalogTitle: 'Quick Add from Catalog',
    quickCatalogSubtitle: 'Tap an item to add it to the bill',
    quickCatalogAgriHint: 'Active rate applies automatically',
    btnManageCatalog: 'Edit Catalog',

    itemsTitle: 'Items / Services',
    btnAddItem: 'Add Item',
    phItemDesc: 'Item or service description',
    labelUnit: 'Unit',
    phQty: 'Qty',
    phRate: 'Rate',
    btnRemoveRow: 'Remove',

    totalsPaymentTitle: 'Totals & Payment',
    labelDiscount: 'Discount',
    discountFixedOption: 'Fixed',
    discountPercentOption: '%',
    labelTax: 'Tax / GST (%)',
    labelPaid: 'Amount Paid / Received',
    labelFooterNote: 'Footer Note / Thank You Message (Optional)',
    phFooterNote: 'Thank you for your business! Kindly pay on time.',
    btnSaveKhata: 'Save to Khata',
    btnSendWhatsApp: 'Send on WhatsApp',
    btnDownloadPDF: 'Download PDF',
    btnPrint: 'Print',
    btnPrintA4: 'Print A4',
    btnPrintThermal: 'Print 80mm Receipt',

    livePreviewLabel: 'Live Invoice Preview',
    previewFormatA4: 'A4 Invoice',
    previewFormatThermal: '80mm Thermal',
    invoiceWord: 'INVOICE',
    receiptWord: 'CASH RECEIPT',
    previewDateLabel: 'Date:',
    previewDueDateLabel: 'Due Date:',
    previewSeasonLabel: 'Crop Season:',
    previewPricingLabel: 'Pricing:',
    billToLabel: 'Bill To',
    balanceDueLabel: 'Balance Due',
    colItem: 'Description',
    colQty: 'Qty',
    colRate: 'Rate',
    colTotal: 'Amount',
    subtotalLabel: 'Subtotal',
    discountLabel: 'Discount',
    taxLabel: 'Tax',
    grandTotalLabel: 'Grand Total',
    paidAmountLabel: 'Paid Amount',
    balanceDueShort: 'Balance Due',
    previewPaymentHeading: 'Payment Details',
    thankYouNote: 'Thank you for your business!',
    poweredByText: 'Powered by HisabKitab',

    statusPaid: 'Paid',
    statusPartial: 'Partial',
    statusUnpaid: 'Unpaid',

    summaryBilled: 'Total Billed',
    summaryReceived: 'Total Received',
    summaryPending: 'Total Pending / Udhaar',
    phSearchKhata: 'Search by client name or invoice #...',
    filterAll: 'All',
    filterPending: 'Pending',
    filterPaid: 'Paid',
    filterAllSeasons: 'All Seasons',
    khataTabBills: 'All Bills',
    khataTabCustomers: 'Customers',
    thInvoice: 'Invoice / Date',
    thClient: 'Client',
    thTotal: 'Total',
    thPaid: 'Paid',
    thDue: 'Balance Due',
    thStatus: 'Status',
    thActions: 'Actions',
    emptyKhata: 'No records found. Create an invoice and save it to your Khata.',
    emptyCustomers: 'No customers found for the current filters.',
    btnMarkPaid: 'Mark Paid',
    btnRecordPayment: 'Record Payment',
    btnReminder: 'Remind',
    btnView: 'View',
    btnDelete: 'Delete',

    wasooliModalTitle: 'Record Payment (Wasooli)',
    wasooliSubtitle: 'Add a partial or full payment — remaining balance and status update automatically',
    wasooliAmountLabel: 'Amount Received',
    wasooliMethodLabel: 'Payment Method',
    wasooliDateLabel: 'Payment Date',
    wasooliNoteLabel: 'Note / Reference (Optional)',
    phWasooliNote: 'e.g. Cash received, Txn ID or receipt #',
    wasooliSaveBtn: 'Save Payment',
    wasooliHistoryTitle: 'Payment History',
    wasooliNoHistory: 'No payments recorded yet.',
    wasooliQuickFull: 'Full Remaining',
    wasooliQuickHalf: '50%',
    paymentMethodCash: 'Cash',
    paymentMethodJazzCash: 'JazzCash',
    paymentMethodEasyPaisa: 'EasyPaisa',
    paymentMethodBank: 'Bank',
    wasooliPreviewCount: 'payments',

    customerBillsCount: 'Total Bills',
    customerPendingCount: 'Pending Bills',
    customerTotalBilled: 'Total Billed',
    customerTotalReceived: 'Received',
    customerNetDue: 'Net Due',
    btnCustomerRemind: 'WhatsApp Summary Reminder',
    btnShowBills: 'Show Bills',
    btnHideBills: 'Hide Bills',

    backupReminderTitle: 'Backup Reminder',
    backupReminderDesc: 'No JSON backup has been exported in the last 7 days. Export a copy now so your Khata records are never lost.',
    backupReminderCta: 'Export Backup Now',
    backupReminderDismiss: 'Dismiss',
    lastBackupLabel: 'Last backup:',
    lastBackupNever: 'Never exported yet',

    voiceFabLabel: 'Speak Bill',
    voiceModalTitle: 'Voice Khata Agent (Voice Munshi)',
    voiceModalSubtitle: 'Speak a bill or payment in Urdu, Punjabi, or English — review before saving',
    voiceTapToSpeak: 'Tap mic to speak',
    voiceListening: 'Listening to your voice...',
    voiceExampleHintShop: 'Example: "Ahmad bill, 5 kg sugar and 2 packs oil, paid 1000 cash"',
    voiceExampleHintAgri: 'Example: "Haji Akram khata, 5 bori DAP on harvest credit, paid 5000 cash"',
    voiceExampleHintFreelancer: 'Example: "Sarah web design project 300 USD, received 150 via bank"',
    voiceStopAndAnalyze: 'Stop & Parse',
    voiceProcessing: 'Understanding your voice entry...',
    voiceProcessingHint: 'Matching customer, items, units, and rates from your catalog',
    voiceRecordAgain: 'Record Again',
    voiceOfflineError: 'Voice Agent requires an internet connection. Manual billing continues working offline.',
    voiceMicDenied: 'Microphone permission was denied. Please allow mic access in browser settings.',
    voiceMicUnsupported: 'Voice recording is not supported in this browser.',
    voiceGenericError: 'Could not parse voice entry. Please try again or enter manually.',
    voiceTranscriptLabel: 'Transcript',
    voiceSummaryLabel: 'Summary',
    voiceReviewTitle: 'Review & Confirm',
    voiceReviewNotice: 'Nothing is saved or sent on WhatsApp until you confirm with 1 tap.',
    voiceIntentInvoice: 'New Bill / Invoice',
    voiceIntentPayment: 'Payment Received (Wasooli)',
    voiceIntentUnknown: 'Needs Clarification',
    voiceUnknownDesc: 'Could not detect a clear bill or payment. Please record again or switch to manual entry.',
    voiceRateMissingBadge: 'Enter Rate',
    voiceRateCatalogBadge: 'Catalog Rate',
    voiceRateSpokenBadge: 'Spoken Rate',
    voiceMissingRateWarning: 'Items with missing rates are highlighted in amber — enter a rate before saving.',
    voiceCreditBadge: 'Credit / Udhaar',
    voiceCashBadge: 'Cash',
    voiceSaveAndWhatsApp: 'Save & Send WhatsApp',
    voiceSaveOnly: 'Save to Khata Only',
    voiceEditInBuilder: 'Edit in Full Builder',
    voiceSelectOpenBill: 'Select open bill for Wasooli',
    voiceNoOpenBills: 'No unpaid or partial bills found in Khata.',
    voiceConfirmWasooliWhatsApp: 'Confirm Wasooli & Send WhatsApp Receipt',
    voiceConfirmWasooliOnly: 'Confirm Wasooli Only',
    voiceContinueManually: 'Continue Manually',
    voiceMaxDurationHint: 'Max 30 seconds',
    toastVoiceDraftLoaded: 'Voice entry loaded into Invoice Builder.',
    toastVoiceInvoiceSaved: 'Voice invoice saved to Khata!',

    settingsTitle: 'Settings & Business Mode',
    settingsSubtitle: 'Manage mode, quick catalog, payment methods, and local backups',
    settingsModeTitle: 'Business Mode Switcher',
    settingsModeSub: 'Unlock mode-specific units, pricing, and invoice layouts without clutter',
    settingsCatalogTitle: 'Item / Service Catalog',
    settingsCatalogSub: 'Add or edit quick-tap items and rates for the active mode',
    catalogNameUr: 'Urdu Name',
    catalogNameEn: 'English Name',
    catalogUnit: 'Unit',
    catalogRate: 'Rate',
    catalogCashRate: 'Cash Rate',
    catalogCreditRate: 'Harvest-Credit Rate',
    btnAddCatalogItem: 'Save Item',
    btnResetCatalog: 'Reset Defaults',
    settingsDataTitle: 'Data Backup, Restore & Export',
    settingsDataSub: 'Export JSON backups or CSV ledgers so your local data is never lost',
    btnExportJson: 'Export JSON Backup',
    btnImportJson: 'Restore JSON Backup',
    btnExportCsv: 'Export Khata CSV',
    dataOfflineBadge: 'Offline Local Storage Active',
    restoreModalTitle: 'Restore Backup?',
    restoreModalDesc: 'This will replace your current local data with the selected backup file. Continue?',
    btnConfirmRestore: 'Yes, Restore',

    deleteModalTitle: 'Delete Record?',
    deleteModalDesc: 'Are you sure you want to permanently remove this invoice from your Khata?',
    btnCancel: 'Cancel',
    btnConfirmDelete: 'Yes, Delete',

    toastSaved: 'Invoice saved to Khata!',
    toastMarkedPaid: 'Marked as Paid successfully!',
    toastPaymentRecorded: 'Payment recorded successfully!',
    toastPaymentInvalidAmount: 'Please enter a valid payment amount.',
    toastDeleted: 'Record deleted from Khata.',
    toastPDF: 'Generating PDF file...',
    toastLoaded: 'Invoice loaded into editor.',
    toastLogoSaved: 'Logo compressed and saved!',
    toastLogoRemoved: 'Logo removed.',
    toastLogoError: 'Could not process logo image. Please pick a valid PNG or JPG.',
    toastNeedClient: 'Please enter the client name first.',
    toastNeedPhone: 'Please enter a valid client WhatsApp number.',
    toastModeChanged: 'Business mode updated!',
    toastCatalogAdded: 'Catalog item saved!',
    toastCatalogRemoved: 'Item removed from catalog.',
    toastCatalogReset: 'Catalog reset to default items.',
    toastBackupExported: 'JSON backup downloaded!',
    toastBackupRestored: 'Backup restored successfully!',
    toastBackupInvalid: 'Invalid backup file. Please choose a valid HisabKitab JSON backup.',
    toastCsvExported: 'CSV ledger exported!',
    toastItemAddedToBill: 'Added item to bill',
    toastNewInvoice: 'Started new bill',
    defaultBizName: 'My Business',

    currencies: {
      PKR: 'PKR (Rs.) — Pakistani Rupee',
      USD: 'USD ($) — US Dollar',
      AED: 'AED — UAE Dirham',
      SAR: 'SAR — Saudi Riyal',
      GBP: 'GBP (£) — British Pound',
    },
    units: {
      kg: 'kg',
      pcs: 'pcs',
      box: 'box',
      pack: 'pack',
      bori: 'Bori',
      liter: 'Liter',
      bottle: 'Bottle',
      acre: 'Acre',
      hrs: 'hrs',
      project: 'Project',
      milestone: 'Milestone',
    },
    cropSeasons: {
      wheat_rabi_2026: 'Wheat Rabi 2026',
      cotton_kharif_2026: 'Cotton Kharif 2026',
      rice_kharif_2026: 'Rice Kharif 2026',
      sugarcane_2026: 'Sugarcane 2026',
      maize_2026: 'Maize 2026',
      other: 'Other Season',
    },
  },
};

export function getActivePaymentLinesForWhatsApp(
  payments: PaymentConfig,
  lang: Language
): string {
  const lines: string[] = [];
  if (payments.bank.enabled && (payments.bank.iban || payments.bank.bankName)) {
    lines.push(
      `• *${payments.bank.bankName || 'Bank'}:* ${payments.bank.iban}${
        payments.bank.title ? ` (${payments.bank.title})` : ''
      }`
    );
  }
  if (payments.jc.enabled && (payments.jc.number || payments.jc.title)) {
    lines.push(
      `• *JazzCash:* ${payments.jc.number}${payments.jc.title ? ` (${payments.jc.title})` : ''}`
    );
  }
  if (payments.ep.enabled && (payments.ep.number || payments.ep.title)) {
    lines.push(
      `• *EasyPaisa:* ${payments.ep.number}${payments.ep.title ? ` (${payments.ep.title})` : ''}`
    );
  }
  if (lines.length === 0) return '';
  const heading =
    lang === 'ur' ? '\n💳 *ادائیگی کی تفصیلات:*\n' : '\n💳 *Payment Details:*\n';
  return heading + lines.join('\n') + '\n';
}

export function buildWhatsAppInvoiceMessage(params: {
  lang: Language;
  bizName: string;
  invoiceNumber: string;
  clientName: string;
  mode: BusinessMode;
  cropSeason: CropSeasonId;
  agriRateType: AgriRateType;
  items: InvoiceItem[];
  calc: InvoiceCalculation;
  payments: PaymentConfig;
}): string {
  const {
    lang,
    bizName,
    invoiceNumber,
    clientName,
    mode,
    cropSeason,
    agriRateType,
    items,
    calc,
    payments,
  } = params;
  const dict = i18n[lang];
  const paymentText = getActivePaymentLinesForWhatsApp(payments, lang);

  const itemsList = items
    .filter((i) => i.desc.trim() !== '')
    .map((i) => {
      const unitText = dict.units[i.unit] || i.unit;
      return `• ${i.desc} (${i.qty} ${unitText} × ${formatMoney(i.rate, calc.currency)}) = ${formatMoney(
        i.qty * i.rate,
        calc.currency
      )}`;
    })
    .join('\n');

  const agriLine =
    mode === 'agri'
      ? lang === 'ur'
        ? `🌾 سیزن: *${dict.cropSeasons[cropSeason]}* (${
            agriRateType === 'credit' ? dict.agriRateCredit : dict.agriRateCash
          })\n`
        : `🌾 Season: *${dict.cropSeasons[cropSeason]}* (${
            agriRateType === 'credit' ? dict.agriRateCredit : dict.agriRateCash
          })\n`
      : '';

  if (lang === 'ur') {
    return `السلام علیکم ${clientName}،\n\n*${bizName}* کی طرف سے آپ کی انوائس کی تفصیل:\n📄 انوائس نمبر: *${invoiceNumber}*\n${agriLine}\n${
      itemsList ? `${itemsList}\n\n` : ''
    }💰 کل رقم: *${formatMoney(calc.grandTotal, calc.currency)}*\n✅ وصول شدہ: *${formatMoney(
      calc.paid,
      calc.currency
    )}*\n⏳ بقایا رقم: *${formatMoney(
      calc.balanceDue,
      calc.currency
    )}*\n${paymentText}\nشکریہ!\n_${dict.poweredByText}_`;
  }

  return `Hello ${clientName},\n\nHere is your invoice summary from *${bizName}*:\n📄 Invoice #: *${invoiceNumber}*\n${agriLine}\n${
    itemsList ? `${itemsList}\n\n` : ''
  }💰 Grand Total: *${formatMoney(calc.grandTotal, calc.currency)}*\n✅ Amount Paid: *${formatMoney(
    calc.paid,
    calc.currency
  )}*\n⏳ Balance Due: *${formatMoney(
    calc.balanceDue,
    calc.currency
  )}*\n${paymentText}\nThank you!\n_${dict.poweredByText}_`;
}

export function buildWhatsAppReminderMessage(params: {
  lang: Language;
  bizName: string;
  record: InvoiceRecord;
  payments: PaymentConfig;
}): string {
  const { lang, bizName, record, payments } = params;
  const dict = i18n[lang];
  const paymentText = getActivePaymentLinesForWhatsApp(payments, lang);
  const seasonNote =
    record.mode === 'agri' && record.cropSeason
      ? lang === 'ur'
        ? ` (${dict.cropSeasons[record.cropSeason]})`
        : ` (${dict.cropSeasons[record.cropSeason]})`
      : '';

  if (lang === 'ur') {
    return `السلام علیکم ${record.clientName}،\n\n*${bizName}* کی طرف سے ادائیگی کی یاد دہانی:\nآپ کی انوائس *${
      record.invoiceNumber
    }*${seasonNote} کی بقایا رقم *${formatMoney(
      record.balanceDue,
      record.currency
    )}* واجب الادا ہے۔ براہ کرم سہولت کے مطابق ادائیگی کر دیں۔\n${paymentText}\nشکریہ!`;
  }

  return `Hello ${record.clientName},\n\nPolite payment reminder from *${bizName}*:\nYour invoice *${
    record.invoiceNumber
  }*${seasonNote} has a pending balance of *${formatMoney(
    record.balanceDue,
    record.currency
  )}*. Kindly clear the dues at your earliest convenience.\n${paymentText}\nThank you!`;
}

export function buildWhatsAppCustomerStatement(params: {
  lang: Language;
  bizName: string;
  clientName: string;
  billedByCurrency: Record<string, number>;
  receivedByCurrency: Record<string, number>;
  dueByCurrency: Record<string, number>;
  pendingInvoiceNumbers: string[];
  payments: PaymentConfig;
}): string {
  const {
    lang,
    bizName,
    clientName,
    billedByCurrency,
    receivedByCurrency,
    dueByCurrency,
    pendingInvoiceNumbers,
    payments,
  } = params;
  const dict = i18n[lang];
  const paymentText = getActivePaymentLinesForWhatsApp(payments, lang);

  const formatMap = (map: Record<string, number>) => {
    const entries = Object.entries(map).filter(([, v]) => v > 0);
    if (entries.length === 0) return 'PKR 0';
    return entries.map(([c, v]) => formatMoney(v, c)).join(' + ');
  };

  const billedText = formatMap(billedByCurrency);
  const receivedText = formatMap(receivedByCurrency);
  const dueText = formatMap(dueByCurrency);
  const invList = pendingInvoiceNumbers.length > 0 ? pendingInvoiceNumbers.join(', ') : '—';

  if (lang === 'ur') {
    return `السلام علیکم ${clientName}،\n\n*${bizName}* کی طرف سے آپ کے کھاتہ کا خلاصہ:\n📄 بقایا بل: *${invList}*\n🧾 کل بلنگ: *${billedText}*\n✅ کل وصولی: *${receivedText}*\n⏳ کل بقایا رقم: *${dueText}*\n\nبراہ کرم سہولت کے مطابق بقایا رقم ادا کر دیں۔\n${paymentText}\nشکریہ!\n_${dict.poweredByText}_`;
  }

  return `Hello ${clientName},\n\nAccount summary from *${bizName}*:\n📄 Pending Bills: *${invList}*\n🧾 Total Billed: *${billedText}*\n✅ Total Received: *${receivedText}*\n⏳ Total Balance Due: *${dueText}*\n\nKindly clear the pending balance at your earliest convenience.\n${paymentText}\nThank you!\n_${dict.poweredByText}_`;
}

export function buildWhatsAppPaymentReceipt(params: {
  lang: Language;
  bizName: string;
  clientName: string;
  invoiceNumber: string;
  amountPaidNow: number;
  methodLabel: string;
  currency: CurrencyCode;
  newTotalPaid: number;
  newBalanceDue: number;
}): string {
  const {
    lang,
    bizName,
    clientName,
    invoiceNumber,
    amountPaidNow,
    methodLabel,
    currency,
    newTotalPaid,
    newBalanceDue,
  } = params;
  const dict = i18n[lang];

  if (lang === 'ur') {
    return `السلام علیکم ${clientName}،\n\n*${bizName}* کی طرف سے وصولی کی رسید:\n📄 بل نمبر: *${invoiceNumber}*\n💵 آج وصول شدہ رقم: *${formatMoney(
      amountPaidNow,
      currency
    )}* (${methodLabel})\n✅ کل وصولی: *${formatMoney(
      newTotalPaid,
      currency
    )}*\n⏳ بقایا رقم: *${formatMoney(newBalanceDue, currency)}*\n\nشکریہ!\n_${dict.poweredByText}_`;
  }

  return `Hello ${clientName},\n\nPayment receipt from *${bizName}*:\n📄 Invoice #: *${invoiceNumber}*\n💵 Amount Received: *${formatMoney(
    amountPaidNow,
    currency
  )}* (${methodLabel})\n✅ Total Paid: *${formatMoney(
    newTotalPaid,
    currency
  )}*\n⏳ Remaining Balance: *${formatMoney(newBalanceDue, currency)}*\n\nThank you!\n_${dict.poweredByText}_`;
}
