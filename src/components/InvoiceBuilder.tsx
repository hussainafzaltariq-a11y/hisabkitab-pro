'use client';

import React, { useRef } from 'react';
import {
  Download,
  MessageCircle,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Settings2,
  Sprout,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { buildWhatsAppUrl, calculateInvoice, formatMoney } from '@/lib/calculations';
import { buildWhatsAppInvoiceMessage } from '@/lib/i18n';
import { exportElementToPdf } from '@/lib/pdf';
import { CROP_SEASONS, CURRENCIES, MODE_UNITS } from '@/lib/seed';
import type { CropSeasonId, CurrencyCode, DiscountType, UnitKey } from '@/types';
import { InvoicePreview } from './InvoicePreview';
import { LogoUploader } from './LogoUploader';
import { PaymentMethodsEditor } from './PaymentMethodsEditor';

export function InvoiceBuilder() {
  const {
    lang,
    dict,
    profile,
    updateProfile,
    payments,
    catalog,
    draft,
    updateDraft,
    setAgriRateType,
    addDraftItemRow,
    addCatalogItemToDraft,
    updateDraftItem,
    removeDraftItem,
    resetDraft,
    saveDraftToKhata,
    setActiveTab,
    printFormat,
    showToast,
  } = useApp();

  const previewRef = useRef<HTMLDivElement | null>(null);
  const clientNameRef = useRef<HTMLInputElement | null>(null);

  const isShop = profile.mode === 'shop';
  const isAgri = profile.mode === 'agri';
  const isFreelancer = profile.mode === 'freelancer';

  const modeCatalog = catalog.filter((item) => item.mode === profile.mode);
  const modeUnits = MODE_UNITS[profile.mode];

  function handleSave() {
    const ok = saveDraftToKhata();
    if (!ok) {
      clientNameRef.current?.focus();
    }
  }

  function handleSendWhatsApp() {
    const calc = calculateInvoice(draft);
    const message = buildWhatsAppInvoiceMessage({
      lang,
      bizName: profile.name.trim() || dict.defaultBizName,
      invoiceNumber: draft.invoiceNumber.trim() || 'HK-001',
      clientName: draft.clientName.trim(),
      mode: profile.mode,
      cropSeason: draft.cropSeason,
      agriRateType: draft.agriRateType,
      items: draft.items,
      calc,
      payments,
    });

    const url = buildWhatsAppUrl(draft.clientPhone, message);
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async function handleDownloadPdf() {
    showToast(dict.toastPDF, 'info');
    const fmt = isShop ? printFormat : 'a4';
    await exportElementToPdf(previewRef.current, draft.invoiceNumber.trim() || 'Invoice', fmt);
  }

  function handlePrint() {
    window.print();
  }

  return (
    <section id="view-invoice" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* EDITOR COLUMN */}
      <div className="no-print lg:col-span-6 space-y-5 min-w-0">
        {/* Header Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              {dict.createInvoiceTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{dict.createInvoiceSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => resetDraft(true)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{dict.btnNewInvoice}</span>
          </button>
        </div>

        {/* Card 1: Business Profile & Logo Upload */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4 gap-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>{dict.businessDetails}</span>
            </h3>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold shrink-0">
              {dict.autoSavedBadge}
            </span>
          </div>

          <div className="mb-4">
            <LogoUploader />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelBizName}
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                placeholder={dict.phBizName}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelBizPhone}
              </label>
              <input
                type="text"
                dir="ltr"
                value={profile.phone}
                onChange={(e) => updateProfile({ phone: e.target.value })}
                placeholder={dict.phBizPhone}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelBizAddress}
              </label>
              <input
                type="text"
                value={profile.address}
                onChange={(e) => updateProfile({ address: e.target.value })}
                placeholder={dict.phBizAddress}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Collapsible Payment Methods */}
        <PaymentMethodsEditor collapsible defaultOpen={isFreelancer} />

        {/* Card 3: Client & Invoice Info */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>{dict.clientInvoiceInfo}</span>
          </h3>

          {/* Agri Mode Scoped Controls: Crop Season + Cash vs Harvest-Credit (Udhaar) Toggle */}
          {isAgri && (
            <div className="mb-4 p-3.5 rounded-xl bg-lime-50/70 border border-lime-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-lime-900 mb-1">
                    <Sprout className="w-3.5 h-3.5" />
                    <span>{dict.labelCropSeason}</span>
                  </label>
                  <select
                    value={draft.cropSeason}
                    onChange={(e) => updateDraft({ cropSeason: e.target.value as CropSeasonId })}
                    className="w-full min-h-[44px] rounded-xl border border-lime-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  >
                    {CROP_SEASONS.map((season) => (
                      <option key={season} value={season}>
                        {dict.cropSeasons[season]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-lime-900 mb-1">
                    {dict.labelAgriPricingMode}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 bg-white p-1 rounded-xl border border-lime-300">
                    <button
                      type="button"
                      onClick={() => setAgriRateType('cash')}
                      className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        draft.agriRateType === 'cash'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {dict.agriRateCash}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgriRateType('credit')}
                      className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        draft.agriRateType === 'credit'
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {dict.agriRateCredit}
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-[11px] font-medium text-lime-900/80">
                {draft.agriRateType === 'credit'
                  ? dict.agriRateCreditHint
                  : dict.agriRateCashHint}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelInvoiceNo}
              </label>
              <input
                type="text"
                dir="ltr"
                value={draft.invoiceNumber}
                onChange={(e) => updateDraft({ invoiceNumber: e.target.value })}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-800 text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>

            {/* Multi-Currency Selector ONLY in Freelancer Mode (RULES.md §3) */}
            {isFreelancer ? (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {dict.labelCurrency}
                </label>
                <select
                  value={draft.currency}
                  onChange={(e) => updateDraft({ currency: e.target.value as CurrencyCode })}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                >
                  {CURRENCIES.map((code) => (
                    <option key={code} value={code}>
                      {dict.currencies[code]}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {dict.labelDate}
                </label>
                <input
                  type="date"
                  dir="ltr"
                  value={draft.date}
                  onChange={(e) => updateDraft({ date: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>
            )}

            {isFreelancer && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {dict.labelDate}
                </label>
                <input
                  type="date"
                  dir="ltr"
                  value={draft.date}
                  onChange={(e) => updateDraft({ date: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelDueDate}
              </label>
              <input
                type="date"
                dir="ltr"
                value={draft.dueDate}
                onChange={(e) => updateDraft({ dueDate: e.target.value })}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelClientName}
              </label>
              <input
                ref={clientNameRef}
                type="text"
                value={draft.clientName}
                onChange={(e) => updateDraft({ clientName: e.target.value })}
                placeholder={isAgri ? dict.phClientNameAgri : dict.phClientName}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelClientPhone}
              </label>
              <input
                type="text"
                dir="ltr"
                value={draft.clientPhone}
                onChange={(e) => updateDraft({ clientPhone: e.target.value })}
                placeholder={dict.phClientPhone}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelClientAddress}
              </label>
              <input
                type="text"
                value={draft.clientAddress}
                onChange={(e) => updateDraft({ clientAddress: e.target.value })}
                placeholder={dict.phClientAddress}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Card 3.5: Quick Tap-to-Add Mode Catalog */}
        {modeCatalog.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />
                  <span>{dict.quickCatalogTitle}</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {isAgri ? dict.quickCatalogAgriHint : dict.quickCatalogSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>{dict.btnManageCatalog}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {modeCatalog.map((item) => {
                const activeRate =
                  isAgri && draft.agriRateType === 'credit' && item.creditRate !== undefined
                    ? item.creditRate
                    : item.cashRate;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => addCatalogItemToDraft(item)}
                    className="min-h-[56px] p-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 bg-slate-50/60 text-start transition-all active:scale-[0.98] flex flex-col justify-between gap-1"
                  >
                    <span className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                      {lang === 'ur' ? item.nameUr : item.nameEn}
                    </span>
                    <div className="flex items-center justify-between gap-1 w-full">
                      <span className="text-[11px] font-bold text-emerald-700" dir="ltr">
                        {formatMoney(activeRate, draft.currency)}
                      </span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-500">
                        {dict.units[item.unit]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Card 4: Line Items */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4 gap-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>{dict.itemsTitle}</span>
            </h3>
            <button
              type="button"
              onClick={addDraftItemRow}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-all flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{dict.btnAddItem}</span>
            </button>
          </div>

          <div className="space-y-3">
            {draft.items.map((item, idx) => (
              <div
                key={item.id}
                className="grid grid-cols-12 gap-2 items-center bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/70"
              >
                <div className="col-span-12 sm:col-span-5">
                  <input
                    type="text"
                    value={item.desc}
                    onChange={(e) => updateDraftItem(idx, { desc: e.target.value })}
                    placeholder={dict.phItemDesc}
                    className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <select
                    value={item.unit}
                    aria-label={dict.labelUnit}
                    onChange={(e) => updateDraftItem(idx, { unit: e.target.value as UnitKey })}
                    className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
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
                <div className="col-span-3 sm:col-span-2">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    dir="ltr"
                    value={item.qty}
                    onChange={(e) =>
                      updateDraftItem(idx, { qty: parseFloat(e.target.value) || 0 })
                    }
                    placeholder={dict.phQty}
                    className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    dir="ltr"
                    value={item.rate}
                    onChange={(e) =>
                      updateDraftItem(idx, { rate: parseFloat(e.target.value) || 0 })
                    }
                    placeholder={dict.phRate}
                    className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
                <div className="col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeDraftItem(idx)}
                    aria-label={dict.btnRemoveRow}
                    title={dict.btnRemoveRow}
                    className="min-h-[44px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 5: Totals, Footer Note & Primary Actions */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>{dict.totalsPaymentTitle}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelDiscount}
              </label>
              <div className="flex min-h-[44px] rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500/30 focus-within:border-emerald-500">
                <input
                  type="number"
                  min="0"
                  step="any"
                  dir="ltr"
                  value={draft.discount}
                  onChange={(e) =>
                    updateDraft({ discount: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 text-sm text-start focus:outline-none"
                />
                <select
                  value={draft.discountType}
                  onChange={(e) =>
                    updateDraft({ discountType: e.target.value as DiscountType })
                  }
                  className="bg-slate-100 px-2.5 text-xs font-bold text-slate-700 border-s border-slate-200 focus:outline-none"
                >
                  <option value="fixed">{dict.discountFixedOption}</option>
                  <option value="percent">{dict.discountPercentOption}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelTax}
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="any"
                dir="ltr"
                value={draft.taxPercent}
                onChange={(e) =>
                  updateDraft({ taxPercent: parseFloat(e.target.value) || 0 })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelPaid}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                dir="ltr"
                value={draft.paid}
                onChange={(e) => updateDraft({ paid: parseFloat(e.target.value) || 0 })}
                className="w-full min-h-[44px] rounded-xl border border-emerald-300 bg-emerald-50/40 px-3.5 py-2.5 text-sm font-semibold text-emerald-900 text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.labelFooterNote}
              </label>
              <input
                type="text"
                value={draft.note}
                onChange={(e) => updateDraft({ note: e.target.value })}
                placeholder={dict.phFooterNote}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleSave}
              className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm shadow-emerald-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4 shrink-0" />
              <span>{dict.btnSaveKhata}</span>
            </button>

            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-sm font-bold shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{dict.btnSendWhatsApp}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{dict.btnDownloadPDF}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-semibold transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>
                {isShop
                  ? printFormat === 'thermal80'
                    ? dict.btnPrintThermal
                    : dict.btnPrintA4
                  : dict.btnPrint}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* LIVE PRINTABLE PREVIEW COLUMN */}
      <InvoicePreview previewRef={previewRef} />
    </section>
  );
}
