'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Building2,
  CheckCircle2,
  FileEdit,
  Loader2,
  MessageCircle,
  Mic,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Square,
  Trash2,
  Wallet,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  buildWhatsAppUrl,
  calculateInvoice,
  formatMoney,
  groupCustomerLedgers,
  normalizePakistaniPhone,
} from '@/lib/calculations';
import {
  buildWhatsAppInvoiceMessage,
  buildWhatsAppPaymentReceipt,
} from '@/lib/i18n';
import { CROP_SEASONS, MODE_UNITS } from '@/lib/seed';
import type {
  CropSeasonId,
  InvoiceItem,
  PaymentMethod,
  UnitKey,
  VoiceKhataApiError,
  VoiceKhataResponse,
  VoiceRateSource,
} from '@/types';

interface VoiceKhataModalProps {
  open: boolean;
  onClose: () => void;
}

type ModalPhase = 'idle' | 'recording' | 'processing' | 'review' | 'error';

interface EditableVoiceItem {
  id: string;
  name: string;
  qty: number;
  unit: UnitKey;
  rate: string;
  rateSource: VoiceRateSource;
}

const MAX_RECORD_SECONDS = 30;

const KNOWN_UNITS: UnitKey[] = [
  'kg',
  'pcs',
  'box',
  'pack',
  'bori',
  'liter',
  'bottle',
  'acre',
  'hrs',
  'project',
  'milestone',
];

function pickBestAudioMimeType(): string {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

function normalizeUnit(raw: string, fallback: UnitKey): UnitKey {
  const cleaned = String(raw || '').trim().toLowerCase();
  const aliasMap: Record<string, UnitKey> = {
    kg: 'kg',
    kilo: 'kg',
    kilogram: 'kg',
    کلو: 'kg',
    pcs: 'pcs',
    pc: 'pcs',
    piece: 'pcs',
    pieces: 'pcs',
    عدد: 'pcs',
    box: 'box',
    boxes: 'box',
    carton: 'box',
    باکس: 'box',
    pack: 'pack',
    packet: 'pack',
    پیک: 'pack',
    bori: 'bori',
    bag: 'bori',
    bags: 'bori',
    بوری: 'bori',
    liter: 'liter',
    litre: 'liter',
    l: 'liter',
    لیٹر: 'liter',
    bottle: 'bottle',
    bottles: 'bottle',
    بوتل: 'bottle',
    acre: 'acre',
    acres: 'acre',
    ایکڑ: 'acre',
    hr: 'hrs',
    hrs: 'hrs',
    hour: 'hrs',
    hours: 'hrs',
    project: 'project',
    milestone: 'milestone',
  };
  if (aliasMap[cleaned]) return aliasMap[cleaned];
  if (KNOWN_UNITS.includes(cleaned as UnitKey)) return cleaned as UnitKey;
  return fallback;
}

function normalizeCropSeason(raw: string | null, fallback: CropSeasonId): CropSeasonId {
  if (!raw) return fallback;
  return CROP_SEASONS.includes(raw as CropSeasonId) ? (raw as CropSeasonId) : fallback;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function VoiceKhataModal({ open, onClose }: VoiceKhataModalProps) {
  const {
    lang,
    dict,
    profile,
    payments,
    catalog,
    invoices,
    createInvoiceFromVoice,
    loadVoiceDraftIntoEditor,
    recordInvoicePayment,
    showToast,
  } = useApp();

  const [phase, setPhase] = useState<ModalPhase>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [isOfflineNotice, setIsOfflineNotice] = useState(false);

  // Parsed response + editable review state
  const [parsed, setParsed] = useState<VoiceKhataResponse | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [isCredit, setIsCredit] = useState(false);
  const [cropSeason, setCropSeason] = useState<CropSeasonId>(profile.defaultCropSeason);
  const [reviewItems, setReviewItems] = useState<EditableVoiceItem[]>([]);
  const [paidAmount, setPaidAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [notes, setNotes] = useState('');
  const [selectedOpenInvoiceId, setSelectedOpenInvoiceId] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const cancelledRef = useRef(false);

  const isAgri = profile.mode === 'agri';
  const modeUnits = MODE_UNITS[profile.mode];
  const activeCurrency = profile.mode === 'freelancer' ? profile.defaultCurrency : 'PKR';

  const openBills = useMemo(
    () => invoices.filter((inv) => inv.status !== 'paid' && inv.balanceDue > 0),
    [invoices]
  );

  const stopMediaResources = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
  }, []);

  const resetModalState = useCallback(() => {
    cancelledRef.current = true;
    stopMediaResources();
    setPhase('idle');
    setElapsedSec(0);
    setErrorMessage('');
    setIsOfflineNotice(typeof navigator !== 'undefined' ? !navigator.onLine : false);
    setParsed(null);
    setCustomerName('');
    setCustomerPhone('');
    setIsCredit(false);
    setCropSeason(profile.defaultCropSeason);
    setReviewItems([]);
    setPaidAmount('0');
    setPaymentMethod('cash');
    setNotes('');
    setSelectedOpenInvoiceId('');
  }, [profile.defaultCropSeason, stopMediaResources]);

  useEffect(() => {
    if (!open) {
      resetModalState();
    } else {
      setIsOfflineNotice(typeof navigator !== 'undefined' ? !navigator.onLine : false);
    }
  }, [open, resetModalState]);

  useEffect(() => {
    return () => {
      stopMediaResources();
    };
  }, [stopMediaResources]);

  const populateReviewState = useCallback(
    (data: VoiceKhataResponse) => {
      setParsed(data);
      setCustomerName(data.customerName || '');
      setCustomerPhone(data.matchedCustomerPhone || '');
      setIsCredit(Boolean(data.isCredit));
      setCropSeason(normalizeCropSeason(data.cropSeason, profile.defaultCropSeason));
      setPaidAmount(String(data.paidAmount || 0));
      setPaymentMethod(data.paymentMethod || 'cash');
      setNotes(data.notes || '');

      const defaultUnit = MODE_UNITS[profile.mode][0] || 'pcs';
      const mappedItems: EditableVoiceItem[] = (data.items || []).map((item, idx) => ({
        id: `vitem-${Date.now()}-${idx}`,
        name: item.name,
        qty: item.qty > 0 ? item.qty : 1,
        unit: normalizeUnit(item.unit, defaultUnit),
        rate: item.rate !== null && item.rate > 0 ? String(item.rate) : '',
        rateSource: item.rate === null || item.rate <= 0 ? 'missing' : item.rateSource,
      }));
      setReviewItems(
        mappedItems.length > 0
          ? mappedItems
          : [
              {
                id: `vitem-${Date.now()}-0`,
                name: '',
                qty: 1,
                unit: defaultUnit,
                rate: '',
                rateSource: 'missing',
              },
            ]
      );

      // For record_payment, match best open bill by normalized phone first, then name match
      if (data.intent === 'record_payment') {
        const targetPhone = normalizePakistaniPhone(data.matchedCustomerPhone || '');
        const targetName = (data.customerName || '').trim().toLowerCase();

        const matched =
          openBills.find(
            (b) => targetPhone && normalizePakistaniPhone(b.clientPhone) === targetPhone
          ) ||
          openBills.find(
            (b) =>
              targetName &&
              (b.clientName.toLowerCase().includes(targetName) ||
                targetName.includes(b.clientName.toLowerCase()))
          ) ||
          openBills[0];

        setSelectedOpenInvoiceId(matched ? matched.id : '');
      }

      setPhase('review');
    },
    [openBills, profile.defaultCropSeason, profile.mode]
  );

  const submitAudioToApi = useCallback(
    async (blob: Blob) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsOfflineNotice(true);
        setErrorMessage(dict.voiceOfflineError);
        setPhase('error');
        showToast(dict.voiceOfflineError, 'error');
        return;
      }

      setPhase('processing');
      setErrorMessage('');

      try {
        const modeCatalog = catalog
          .filter((c) => c.mode === profile.mode)
          .map((c) => ({
            nameUr: c.nameUr,
            nameEn: c.nameEn,
            unit: c.unit,
            cashRate: c.cashRate,
            creditRate: c.creditRate,
          }));

        const knownCustomers = groupCustomerLedgers(invoices).map((c) => ({
          name: c.clientName,
          phone: c.clientPhone,
          normalizedPhone: c.normalizedPhone,
        }));

        const ext = blob.type.includes('mp4')
          ? 'm4a'
          : blob.type.includes('ogg')
            ? 'ogg'
            : 'webm';

        const formData = new FormData();
        formData.append('audio', blob, `voice-khata.${ext}`);
        formData.append('mode', profile.mode);
        formData.append('language', lang);
        formData.append('catalog', JSON.stringify(modeCatalog));
        formData.append('customers', JSON.stringify(knownCustomers));

        const response = await fetch('/api/voice-khata', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          let errMsg = dict.voiceGenericError;
          try {
            const errJson = (await response.json()) as Partial<VoiceKhataApiError>;
            errMsg =
              (lang === 'ur' ? errJson.errorUr : errJson.errorEn) ||
              errJson.error ||
              dict.voiceGenericError;
          } catch {
            // Keep default message
          }
          setErrorMessage(errMsg);
          setPhase('error');
          showToast(errMsg, 'error');
          return;
        }

        const data = (await response.json()) as VoiceKhataResponse;
        populateReviewState(data);
      } catch {
        const msg =
          typeof navigator !== 'undefined' && !navigator.onLine
            ? dict.voiceOfflineError
            : dict.voiceGenericError;
        setErrorMessage(msg);
        setPhase('error');
        showToast(msg, 'error');
      }
    },
    [catalog, dict, invoices, lang, populateReviewState, profile.mode, showToast]
  );

  const stopRecordingAndParse = useCallback(() => {
    cancelledRef.current = false;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  }, []);

  const startRecording = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOfflineNotice(true);
      setErrorMessage(dict.voiceOfflineError);
      setPhase('error');
      showToast(dict.voiceOfflineError, 'error');
      return;
    }

    if (
      typeof window === 'undefined' ||
      typeof MediaRecorder === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setErrorMessage(dict.voiceMicUnsupported);
      setPhase('error');
      showToast(dict.voiceMicUnsupported, 'error');
      return;
    }

    setErrorMessage('');
    setIsOfflineNotice(false);
    cancelledRef.current = false;
    chunksRef.current = [];
    setElapsedSec(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredMime = pickBestAudioMimeType();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || preferredMime || 'audio/webm';
        const recordedChunks = [...chunksRef.current];
        stopMediaResources();

        if (cancelledRef.current) return;

        const audioBlob = new Blob(recordedChunks, { type: mime });
        void submitAudioToApi(audioBlob);
      };

      recorder.start();
      setPhase('recording');

      let seconds = 0;
      timerRef.current = window.setInterval(() => {
        seconds += 1;
        setElapsedSec(seconds);
        if (seconds >= MAX_RECORD_SECONDS) {
          stopRecordingAndParse();
        }
      }, 1000);
    } catch {
      stopMediaResources();
      setErrorMessage(dict.voiceMicDenied);
      setPhase('error');
      showToast(dict.voiceMicDenied, 'error');
    }
  }, [dict, showToast, stopMediaResources, stopRecordingAndParse, submitAudioToApi]);

  function handleCancelRecording() {
    cancelledRef.current = true;
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      stopMediaResources();
    }
    setElapsedSec(0);
    setPhase('idle');
  }

  function getMethodLabel(method: PaymentMethod): string {
    switch (method) {
      case 'jazzcash':
        return dict.paymentMethodJazzCash;
      case 'easypaisa':
        return dict.paymentMethodEasyPaisa;
      case 'bank':
        return dict.paymentMethodBank;
      default:
        return dict.paymentMethodCash;
    }
  }

  // Calculations for create_invoice review
  const reviewGrandTotal = useMemo(() => {
    return reviewItems.reduce((sum, item) => {
      const r = parseFloat(item.rate) || 0;
      return sum + (Number(item.qty) || 0) * r;
    }, 0);
  }, [reviewItems]);

  const reviewPaidNum = Math.max(0, parseFloat(paidAmount) || 0);
  const reviewBalanceDue = Math.max(0, reviewGrandTotal - reviewPaidNum);
  const hasMissingRate = useMemo(
    () =>
      reviewItems.some(
        (item) => item.name.trim() !== '' && (item.rate.trim() === '' || (parseFloat(item.rate) || 0) <= 0)
      ),
    [reviewItems]
  );

  function buildInvoiceItemsFromReview(): InvoiceItem[] {
    return reviewItems
      .filter((item) => item.name.trim() !== '')
      .map((item) => ({
        id: item.id,
        desc: item.name.trim(),
        unit: item.unit,
        qty: Number(item.qty) || 1,
        rate: Math.max(0, parseFloat(item.rate) || 0),
      }));
  }

  function handleSaveInvoice(andSendWhatsApp: boolean) {
    if (!customerName.trim()) {
      showToast(dict.toastNeedClient, 'error');
      return;
    }

    const items = buildInvoiceItemsFromReview();
    const record = createInvoiceFromVoice({
      clientName: customerName,
      clientPhone: customerPhone,
      items,
      isCredit,
      cropSeason,
      paidAmount: reviewPaidNum,
      paymentMethod,
      note: notes,
    });

    if (andSendWhatsApp) {
      const calc = calculateInvoice(record);
      const message = buildWhatsAppInvoiceMessage({
        lang,
        bizName: profile.name.trim() || dict.defaultBizName,
        invoiceNumber: record.invoiceNumber,
        clientName: record.clientName,
        mode: record.mode,
        cropSeason: record.cropSeason,
        agriRateType: record.agriRateType,
        items: record.items,
        calc,
        payments,
      });
      const url = buildWhatsAppUrl(record.clientPhone, message);
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    onClose();
  }

  function handleLoadIntoFullBuilder() {
    loadVoiceDraftIntoEditor({
      clientName: customerName,
      clientPhone: customerPhone,
      items: buildInvoiceItemsFromReview(),
      isCredit,
      cropSeason,
      paidAmount: reviewPaidNum,
      note: notes,
    });
    onClose();
  }

  function handleConfirmWasooli(andSendWhatsApp: boolean) {
    const targetBill = openBills.find((b) => b.id === selectedOpenInvoiceId);
    if (!targetBill) return;

    const amountNum = Math.max(0, parseFloat(paidAmount) || 0);
    const ok = recordInvoicePayment(targetBill.id, {
      amount: amountNum,
      date: new Date().toISOString().split('T')[0],
      method: paymentMethod,
      note: notes,
    });

    if (!ok) return;

    if (andSendWhatsApp) {
      const newTotalPaid = Number((targetBill.paid + amountNum).toFixed(2));
      const newBalanceDue = Math.max(0, Number((targetBill.grandTotal - newTotalPaid).toFixed(2)));
      const msg = buildWhatsAppPaymentReceipt({
        lang,
        bizName: profile.name.trim() || dict.defaultBizName,
        clientName: targetBill.clientName,
        invoiceNumber: targetBill.invoiceNumber,
        amountPaidNow: amountNum,
        methodLabel: getMethodLabel(paymentMethod),
        currency: targetBill.currency,
        newTotalPaid,
        newBalanceDue,
      });
      const url = buildWhatsAppUrl(targetBill.clientPhone || customerPhone, msg);
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    onClose();
  }

  if (!open) return null;

  const exampleHint =
    profile.mode === 'agri'
      ? dict.voiceExampleHintAgri
      : profile.mode === 'freelancer'
        ? dict.voiceExampleHintFreelancer
        : dict.voiceExampleHintShop;

  const paymentMethods: {
    id: PaymentMethod;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'cash', label: dict.paymentMethodCash, icon: Banknote },
    { id: 'jazzcash', label: dict.paymentMethodJazzCash, icon: Smartphone },
    { id: 'easypaisa', label: dict.paymentMethodEasyPaisa, icon: Wallet },
    { id: 'bank', label: dict.paymentMethodBank, icon: Building2 },
  ];

  const selectedOpenBill = openBills.find((b) => b.id === selectedOpenInvoiceId) || null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.voiceModalTitle}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-2xl max-w-xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 my-auto max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                {dict.voiceModalTitle}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-snug">
                {dict.voiceModalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.btnCancel}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Offline Inline Notice */}
        {isOfflineNotice && phase !== 'error' && (
          <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
            <WifiOff className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{dict.voiceOfflineError}</span>
          </div>
        )}

        {/* ==================== PHASE: IDLE ==================== */}
        {phase === 'idle' && (
          <div className="py-6 text-center space-y-4">
            <button
              type="button"
              onClick={startRecording}
              className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 hover:from-emerald-600 hover:to-teal-800 text-white shadow-xl shadow-emerald-600/30 flex items-center justify-center transition-all active:scale-95 ring-4 ring-emerald-100"
              aria-label={dict.voiceTapToSpeak}
            >
              <Mic className="w-10 h-10" />
            </button>

            <div>
              <p className="text-sm font-extrabold text-slate-900">{dict.voiceTapToSpeak}</p>
              <p className="text-[11px] text-slate-500 mt-1">{dict.voiceMaxDurationHint}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
              {exampleHint}
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                {dict.voiceContinueManually}
              </button>
            </div>
          </div>
        )}

        {/* ==================== PHASE: RECORDING ==================== */}
        {phase === 'recording' && (
          <div className="py-6 text-center space-y-5">
            <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-rose-400/30 animate-ping" />
              <div className="relative w-24 h-24 rounded-full bg-rose-600 text-white shadow-xl shadow-rose-600/30 flex items-center justify-center">
                <Mic className="w-10 h-10" />
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-extrabold text-rose-700">{dict.voiceListening}</p>
              <p className="text-xl font-extrabold text-slate-900 font-mono" dir="ltr">
                {formatTimer(elapsedSec)} / {formatTimer(MAX_RECORD_SECONDS)}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={stopRecordingAndParse}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm flex items-center justify-center gap-2"
              >
                <Square className="w-4 h-4 fill-current shrink-0" />
                <span>{dict.voiceStopAndAnalyze}</span>
              </button>

              <button
                type="button"
                onClick={handleCancelRecording}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold"
              >
                {dict.btnCancel}
              </button>
            </div>
          </div>
        )}

        {/* ==================== PHASE: PROCESSING ==================== */}
        {phase === 'processing' && (
          <div className="py-10 text-center space-y-3">
            <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mx-auto" />
            <p className="text-sm font-extrabold text-slate-900">{dict.voiceProcessing}</p>
            <p className="text-xs text-slate-500">{dict.voiceProcessingHint}</p>
          </div>
        )}

        {/* ==================== PHASE: ERROR ==================== */}
        {phase === 'error' && (
          <div className="py-6 space-y-4">
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
              {isOfflineNotice ? (
                <WifiOff className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <p className="text-xs sm:text-sm font-semibold text-rose-900 leading-relaxed">
                {errorMessage || dict.voiceGenericError}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold"
              >
                {dict.voiceContinueManually}
              </button>
              <button
                type="button"
                onClick={() => {
                  setErrorMessage('');
                  setPhase('idle');
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>{dict.voiceRecordAgain}</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== PHASE: REVIEW & CONFIRM ==================== */}
        {phase === 'review' && parsed && (
          <div className="mt-4 space-y-4">
            {/* Intent & Transcript Box */}
            <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-emerald-900">
                  {dict.voiceReviewTitle}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-emerald-200 text-[11px] font-bold text-emerald-800">
                  {parsed.intent === 'create_invoice'
                    ? dict.voiceIntentInvoice
                    : parsed.intent === 'record_payment'
                      ? dict.voiceIntentPayment
                      : dict.voiceIntentUnknown}
                </span>
              </div>

              {(lang === 'ur' ? parsed.summaryUrdu : parsed.summaryEnglish) && (
                <p className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed">
                  {lang === 'ur'
                    ? parsed.summaryUrdu || parsed.summaryEnglish
                    : parsed.summaryEnglish || parsed.summaryUrdu}
                </p>
              )}

              {parsed.transcript && (
                <div className="text-[11px] text-slate-600 bg-white/80 rounded-lg px-2.5 py-1.5 border border-emerald-100">
                  <span className="font-bold text-slate-500">{dict.voiceTranscriptLabel}: </span>
                  <span>{parsed.transcript}</span>
                </div>
              )}

              <p className="text-[11px] text-emerald-800/80">{dict.voiceReviewNotice}</p>
            </div>

            {/* ---------- UNKNOWN INTENT ---------- */}
            {parsed.intent === 'unknown' && (
              <div className="space-y-4">
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {dict.voiceUnknownDesc}
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold"
                  >
                    {dict.voiceContinueManually}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhase('idle')}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>{dict.voiceRecordAgain}</span>
                  </button>
                </div>
              </div>
            )}

            {/* ---------- CREATE INVOICE INTENT ---------- */}
            {parsed.intent === 'create_invoice' && (
              <div className="space-y-4">
                {/* Customer Info & Credit/Cash Toggle */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {dict.labelClientName}
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={isAgri ? dict.phClientNameAgri : dict.phClientName}
                      className={`w-full min-h-[44px] rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                        !customerName.trim()
                          ? 'border-amber-400 bg-amber-50/60'
                          : 'border-slate-200 bg-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {dict.labelClientPhone}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder={dict.phClientPhone}
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 py-2 text-sm text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    />
                  </div>
                </div>

                {/* Credit/Cash Badge + Agri Crop Season */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCredit((prev) => !prev)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                      isCredit
                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                        : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                    }`}
                  >
                    {isCredit ? dict.voiceCreditBadge : dict.voiceCashBadge}
                  </button>

                  {isAgri && (
                    <select
                      value={cropSeason}
                      aria-label={dict.labelCropSeason}
                      onChange={(e) => setCropSeason(e.target.value as CropSeasonId)}
                      className="min-h-[40px] rounded-xl border border-lime-300 bg-lime-50 px-3 py-1.5 text-xs font-bold text-lime-900"
                    >
                      {CROP_SEASONS.map((s) => (
                        <option key={s} value={s}>
                          {dict.cropSeasons[s]}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Missing Rate Warning */}
                {hasMissingRate && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 flex items-start gap-2 text-xs text-amber-900 font-semibold">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{dict.voiceMissingRateWarning}</span>
                  </div>
                )}

                {/* Editable Line Items */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">{dict.itemsTitle}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setReviewItems((prev) => [
                          ...prev,
                          {
                            id: `vitem-${Date.now()}`,
                            name: '',
                            qty: 1,
                            unit: modeUnits[0] || 'pcs',
                            rate: '',
                            rateSource: 'missing',
                          },
                        ])
                      }
                      className="min-h-[36px] px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{dict.btnAddItem}</span>
                    </button>
                  </div>

                  {reviewItems.map((item, idx) => {
                    const rateMissing =
                      item.rate.trim() === '' || (parseFloat(item.rate) || 0) <= 0;
                    return (
                      <div
                        key={item.id}
                        className={`p-2.5 rounded-xl border space-y-2 ${
                          rateMissing
                            ? 'border-amber-300 bg-amber-50/40'
                            : 'border-slate-200 bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              setReviewItems((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, name: e.target.value } : r
                                )
                              )
                            }
                            placeholder={dict.phItemDesc}
                            className="flex-1 min-h-[40px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-semibold"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setReviewItems((prev) =>
                                prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                              )
                            }
                            aria-label={dict.btnRemoveRow}
                            className="min-h-[40px] min-w-[36px] rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-3">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              dir="ltr"
                              value={item.qty}
                              aria-label={dict.phQty}
                              onChange={(e) =>
                                setReviewItems((prev) =>
                                  prev.map((r, i) =>
                                    i === idx ? { ...r, qty: parseFloat(e.target.value) || 0 } : r
                                  )
                                )
                              }
                              className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-center font-semibold"
                            />
                          </div>
                          <div className="col-span-4">
                            <select
                              value={item.unit}
                              aria-label={dict.labelUnit}
                              onChange={(e) =>
                                setReviewItems((prev) =>
                                  prev.map((r, i) =>
                                    i === idx ? { ...r, unit: e.target.value as UnitKey } : r
                                  )
                                )
                              }
                              className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold"
                            >
                              {!modeUnits.includes(item.unit) && (
                                <option value={item.unit}>{dict.units[item.unit]}</option>
                              )}
                              {modeUnits.map((u) => (
                                <option key={u} value={u}>
                                  {dict.units[u]}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="col-span-5">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              dir="ltr"
                              value={item.rate}
                              placeholder={dict.voiceRateMissingBadge}
                              aria-label={dict.phRate}
                              onChange={(e) =>
                                setReviewItems((prev) =>
                                  prev.map((r, i) =>
                                    i === idx
                                      ? {
                                          ...r,
                                          rate: e.target.value,
                                          rateSource:
                                            (parseFloat(e.target.value) || 0) > 0
                                              ? 'spoken'
                                              : 'missing',
                                        }
                                      : r
                                  )
                                )
                              }
                              className={`w-full min-h-[40px] rounded-lg border px-2.5 py-1.5 text-xs text-start font-bold ${
                                rateMissing
                                  ? 'border-amber-400 bg-white text-amber-900 ring-2 ring-amber-300/60'
                                  : 'border-slate-200 bg-white text-slate-900'
                              }`}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px]">
                          <span
                            className={`px-2 py-0.5 rounded font-bold ${
                              rateMissing
                                ? 'bg-amber-200 text-amber-950'
                                : item.rateSource === 'catalog'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-sky-100 text-sky-800'
                            }`}
                          >
                            {rateMissing
                              ? dict.voiceRateMissingBadge
                              : item.rateSource === 'catalog'
                                ? dict.voiceRateCatalogBadge
                                : dict.voiceRateSpokenBadge}
                          </span>
                          <span className="font-bold text-slate-700" dir="ltr">
                            {formatMoney(
                              (Number(item.qty) || 0) * (parseFloat(item.rate) || 0),
                              activeCurrency
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Paid Amount + Method + Live Totals */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {dict.labelPaid} ({activeCurrency})
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        dir="ltr"
                        value={paidAmount}
                        onChange={(e) => setPaidAmount(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm font-bold text-emerald-900 text-start"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {dict.wasooliMethodLabel}
                      </label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                        className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800"
                      >
                        {paymentMethods.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 block">{dict.thTotal}</span>
                      <span className="font-extrabold text-slate-900" dir="ltr">
                        {formatMoney(reviewGrandTotal, activeCurrency)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">{dict.thPaid}</span>
                      <span className="font-extrabold text-emerald-700" dir="ltr">
                        {formatMoney(reviewPaidNum, activeCurrency)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">{dict.thDue}</span>
                      <span className="font-extrabold text-amber-700" dir="ltr">
                        {formatMoney(reviewBalanceDue, activeCurrency)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3 Primary Confirmation Actions */}
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSaveInvoice(true)}
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-extrabold shadow-sm flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{dict.voiceSaveAndWhatsApp}</span>
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveInvoice(false)}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5"
                    >
                      <Save className="w-4 h-4 shrink-0" />
                      <span>{dict.voiceSaveOnly}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleLoadIntoFullBuilder}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5"
                    >
                      <FileEdit className="w-4 h-4 shrink-0" />
                      <span>{dict.voiceEditInBuilder}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPhase('idle')}
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{dict.voiceRecordAgain}</span>
                  </button>
                </div>
              </div>
            )}

            {/* ---------- RECORD PAYMENT (WASOOLI) INTENT ---------- */}
            {parsed.intent === 'record_payment' && (
              <div className="space-y-4">
                {openBills.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
                    <p className="text-xs sm:text-sm font-semibold text-slate-600">
                      {dict.voiceNoOpenBills}
                    </p>
                    <button
                      type="button"
                      onClick={onClose}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                    >
                      {dict.voiceContinueManually}
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {dict.voiceSelectOpenBill}
                      </label>
                      <select
                        value={selectedOpenInvoiceId}
                        onChange={(e) => setSelectedOpenInvoiceId(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900"
                      >
                        {openBills.map((bill) => (
                          <option key={bill.id} value={bill.id}>
                            {bill.invoiceNumber} — {bill.clientName} ({formatMoney(bill.balanceDue, bill.currency)})
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedOpenBill && (
                      <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-500 block">{dict.thTotal}</span>
                          <span className="font-bold text-slate-900" dir="ltr">
                            {formatMoney(selectedOpenBill.grandTotal, selectedOpenBill.currency)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">{dict.thPaid}</span>
                          <span className="font-bold text-emerald-700" dir="ltr">
                            {formatMoney(selectedOpenBill.paid, selectedOpenBill.currency)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">{dict.thDue}</span>
                          <span className="font-bold text-amber-600" dir="ltr">
                            {formatMoney(selectedOpenBill.balanceDue, selectedOpenBill.currency)}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          {dict.wasooliAmountLabel}
                        </label>
                        <input
                          type="number"
                          min="0.01"
                          step="any"
                          dir="ltr"
                          value={paidAmount}
                          onChange={(e) => setPaidAmount(e.target.value)}
                          className="w-full min-h-[44px] rounded-xl border border-emerald-300 bg-emerald-50/40 px-3 py-2 text-base font-bold text-emerald-900 text-start"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          {dict.wasooliNoteLabel}
                        </label>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder={dict.phWasooliNote}
                          className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        {dict.wasooliMethodLabel}
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {paymentMethods.map((m) => {
                          const Icon = m.icon;
                          const active = paymentMethod === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setPaymentMethod(m.id)}
                              className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                                active
                                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                                  : 'border-slate-200 bg-white text-slate-700'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5 shrink-0" />
                              <span>{m.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleConfirmWasooli(true)}
                        className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-extrabold shadow-sm flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>{dict.voiceConfirmWasooliWhatsApp}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleConfirmWasooli(false)}
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{dict.voiceConfirmWasooliOnly}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPhase('idle')}
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{dict.voiceRecordAgain}</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
