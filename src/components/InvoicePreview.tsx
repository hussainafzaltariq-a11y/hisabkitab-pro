'use client';

import React from 'react';
import { CreditCard, Printer, Receipt } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { calculateInvoice, formatMoney } from '@/lib/calculations';

interface InvoicePreviewProps {
  previewRef: React.RefObject<HTMLDivElement | null>;
}

export function InvoicePreview({ previewRef }: InvoicePreviewProps) {
  const {
    profile,
    payments,
    draft,
    dict,
    printFormat,
    setPrintFormat,
  } = useApp();

  const calc = calculateInvoice(draft);
  const isShop = profile.mode === 'shop';
  const isAgri = profile.mode === 'agri';
  const effectiveFormat = isShop ? printFormat : 'a4';

  const statusPillClass =
    calc.status === 'paid'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
      : calc.status === 'partial'
        ? 'bg-sky-100 text-sky-800 border-sky-300'
        : 'bg-amber-100 text-amber-800 border-amber-300';

  const statusText =
    calc.status === 'paid'
      ? dict.statusPaid
      : calc.status === 'partial'
        ? dict.statusPartial
        : dict.statusUnpaid;

  const hasJazzCash = payments.jc.enabled && Boolean(payments.jc.number || payments.jc.title);
  const hasEasyPaisa = payments.ep.enabled && Boolean(payments.ep.number || payments.ep.title);
  const hasBank = payments.bank.enabled && Boolean(payments.bank.iban || payments.bank.bankName);
  const hasAnyPayment = hasJazzCash || hasEasyPaisa || hasBank;

  const bizName = profile.name.trim() || dict.defaultBizName;
  const paymentCount = draft.payments?.length || 0;

  return (
    <div id="invoice-preview-wrapper" className="lg:col-span-6 lg:sticky lg:top-24 min-w-0">
      {/* Preview Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase text-slate-500">
            {dict.livePreviewLabel}
          </span>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusPillClass}`}>
            {statusText}
          </span>
        </div>

        {/* 80mm Thermal Receipt Toggle ONLY in Shop Mode (RULES.md §3) */}
        {isShop && (
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setPrintFormat('a4')}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                effectiveFormat === 'a4'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{dict.previewFormatA4}</span>
            </button>
            <button
              type="button"
              onClick={() => setPrintFormat('thermal80')}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                effectiveFormat === 'thermal80'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>{dict.previewFormatThermal}</span>
            </button>
          </div>
        )}
      </div>

      {/* Printable Preview Container */}
      {effectiveFormat === 'thermal80' ? (
        /* ==================== 80mm THERMAL RECEIPT LAYOUT ==================== */
        <div className="flex justify-center">
          <div
            ref={previewRef}
            id="invoice-preview"
            className="thermal-receipt bg-white w-full max-w-[320px] rounded-2xl border border-slate-200 shadow-lg shadow-slate-200/60 p-4 text-slate-900"
          >
            {/* Header */}
            <div className="text-center pb-3 border-b border-dashed border-slate-300">
              {profile.logoBase64 && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.logoBase64}
                  alt={bizName}
                  className="w-12 h-12 object-contain mx-auto mb-1.5 rounded-lg"
                />
              )}
              <h2 className="text-base font-extrabold leading-tight">{bizName}</h2>
              {profile.address.trim() && (
                <p className="text-[11px] text-slate-600 mt-0.5">{profile.address}</p>
              )}
              {profile.phone.trim() && (
                <p className="text-[11px] text-slate-700 font-semibold mt-0.5" dir="ltr">
                  {profile.phone}
                </p>
              )}
              <div className="mt-2 flex items-center justify-center gap-1.5 flex-wrap">
                <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-[10px] font-extrabold uppercase">
                  {dict.receiptWord}
                </span>
                <span
                  className={`inline-block px-2 py-0.5 rounded border text-[10px] font-extrabold ${statusPillClass}`}
                >
                  {statusText}
                </span>
              </div>
            </div>

            {/* Meta & Client */}
            <div className="py-2.5 text-xs space-y-1 border-b border-dashed border-slate-300">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{dict.labelInvoiceNo}:</span>
                <span className="font-bold" dir="ltr">
                  {draft.invoiceNumber || 'HK-001'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{dict.previewDateLabel}</span>
                <span className="font-medium" dir="ltr">
                  {draft.date}
                </span>
              </div>
              {draft.dueDate && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">{dict.previewDueDateLabel}</span>
                  <span className="font-semibold text-rose-600" dir="ltr">
                    {draft.dueDate}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{dict.billToLabel}:</span>
                <span className="font-bold text-end">{draft.clientName.trim() || '—'}</span>
              </div>
              {draft.clientPhone.trim() && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">{dict.labelBizPhone}:</span>
                  <span dir="ltr">{draft.clientPhone}</span>
                </div>
              )}
            </div>

            {/* Items */}
            <div className="py-2.5 border-b border-dashed border-slate-300">
              <table className="w-full text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-1 text-start font-bold">{dict.colItem}</th>
                    <th className="py-1 text-center font-bold">{dict.colQty}</th>
                    <th className="py-1 text-end font-bold">{dict.colTotal}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {draft.items.map((item) => {
                    const rowTotal = (Number(item.qty) || 0) * (Number(item.rate) || 0);
                    return (
                      <tr key={item.id}>
                        <td className="py-1.5 text-start pe-1">
                          <div className="font-semibold text-slate-900">
                            {item.desc.trim() || '—'}
                          </div>
                          <div className="text-[10px] text-slate-500" dir="ltr">
                            @{formatMoney(item.rate, calc.currency)} / {dict.units[item.unit]}
                          </div>
                        </td>
                        <td className="py-1.5 text-center align-top" dir="ltr">
                          {item.qty || 0}
                        </td>
                        <td className="py-1.5 text-end font-semibold align-top whitespace-nowrap" dir="ltr">
                          {formatMoney(rowTotal, calc.currency)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="py-2.5 space-y-1 text-xs border-b border-dashed border-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-600">{dict.subtotalLabel}</span>
                <span className="font-semibold" dir="ltr">
                  {formatMoney(calc.subtotal, calc.currency)}
                </span>
              </div>
              {calc.discountAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    {calc.discountType === 'percent'
                      ? `${dict.discountLabel} (${calc.discountInput}%)`
                      : dict.discountLabel}
                  </span>
                  <span className="font-semibold text-rose-600" dir="ltr">
                    - {formatMoney(calc.discountAmount, calc.currency)}
                  </span>
                </div>
              )}
              {calc.taxPercent > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    {dict.taxLabel} ({calc.taxPercent}%)
                  </span>
                  <span className="font-semibold" dir="ltr">
                    + {formatMoney(calc.taxAmount, calc.currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm font-extrabold pt-1.5 border-t border-slate-200">
                <span>{dict.grandTotalLabel}</span>
                <span dir="ltr">{formatMoney(calc.grandTotal, calc.currency)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>
                  {dict.paidAmountLabel}
                  {paymentCount > 1 && (
                    <span className="text-[10px] ms-1 text-emerald-600">
                      (<span dir="ltr">{paymentCount}</span> {dict.wasooliPreviewCount})
                    </span>
                  )}
                </span>
                <span dir="ltr">{formatMoney(calc.paid, calc.currency)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-amber-800 bg-amber-50 px-2 py-1 rounded">
                <span>{dict.balanceDueShort}</span>
                <span dir="ltr">{formatMoney(calc.balanceDue, calc.currency)}</span>
              </div>
            </div>

            {/* Payment Details */}
            {hasAnyPayment && (
              <div className="py-2.5 text-[11px] space-y-1 border-b border-dashed border-slate-300">
                <p className="font-bold text-slate-800">{dict.previewPaymentHeading}</p>
                {hasJazzCash && (
                  <p className="text-slate-700">
                    <span className="font-bold">{dict.paymentJazzCash}:</span>{' '}
                    <span dir="ltr">{payments.jc.number}</span>
                    {payments.jc.title ? ` (${payments.jc.title})` : ''}
                  </p>
                )}
                {hasEasyPaisa && (
                  <p className="text-slate-700">
                    <span className="font-bold">{dict.paymentEasyPaisa}:</span>{' '}
                    <span dir="ltr">{payments.ep.number}</span>
                    {payments.ep.title ? ` (${payments.ep.title})` : ''}
                  </p>
                )}
                {hasBank && (
                  <p className="text-slate-700 break-all">
                    <span className="font-bold">
                      {payments.bank.bankName || dict.bankAccountLabel}:
                    </span>{' '}
                    <span dir="ltr">{payments.bank.iban}</span>
                  </p>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="pt-2.5 text-center text-[10px] text-slate-500 space-y-1">
              <p className="font-medium text-slate-700">{draft.note.trim() || dict.thankYouNote}</p>
              <p className="text-slate-400 font-semibold">{dict.poweredByText}</p>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== A4 INVOICE LAYOUT ==================== */
        <div
          ref={previewRef}
          id="invoice-preview"
          className="bg-white rounded-2xl border border-slate-200 shadow-lg shadow-slate-200/60 p-5 sm:p-8"
        >
          {/* Invoice Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b-2 border-emerald-600">
            <div className="flex items-start gap-3.5 min-w-0">
              {profile.logoBase64 && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.logoBase64}
                  alt={bizName}
                  className="w-16 h-16 object-contain rounded-xl border border-slate-100 bg-white shrink-0"
                />
              )}
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight break-words">
                  {bizName}
                </h2>
                {profile.address.trim() && (
                  <p className="text-xs text-slate-500 mt-1">{profile.address}</p>
                )}
                {profile.phone.trim() && (
                  <p className="text-xs text-slate-600 font-medium mt-0.5" dir="ltr">
                    {profile.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="sm:text-end shrink-0">
              <div className="flex flex-wrap sm:justify-end items-center gap-1.5">
                <span className="inline-block px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-extrabold uppercase">
                  {dict.invoiceWord}
                </span>
                <span
                  className={`inline-block px-2.5 py-1 rounded-lg border text-xs font-extrabold ${statusPillClass}`}
                >
                  {statusText}
                </span>
              </div>
              <div className="mt-2 space-y-0.5">
                <p className="text-sm font-bold text-slate-800" dir="ltr">
                  {draft.invoiceNumber || 'HK-001'}
                </p>
                <p className="text-xs text-slate-500">
                  <span>{dict.previewDateLabel}</span>{' '}
                  <span className="font-medium text-slate-700" dir="ltr">
                    {draft.date}
                  </span>
                </p>
                {draft.dueDate && (
                  <p className="text-xs text-slate-500">
                    <span>{dict.previewDueDateLabel}</span>{' '}
                    <span className="font-semibold text-rose-600" dir="ltr">
                      {draft.dueDate}
                    </span>
                  </p>
                )}
                {/* Agri Mode Season & Rate Type Tag (ONLY in agri mode) */}
                {isAgri && (
                  <div className="pt-1 flex flex-wrap sm:justify-end gap-1">
                    <span className="px-2 py-0.5 rounded-md bg-lime-100 text-lime-900 text-[11px] font-bold">
                      {dict.cropSeasons[draft.cropSeason]}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                        draft.agriRateType === 'credit'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {draft.agriRateType === 'credit'
                        ? dict.agriRateCredit
                        : dict.agriRateCash}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bill To Section */}
          <div className="py-4 flex flex-col sm:flex-row justify-between gap-3 bg-slate-50/80 rounded-xl px-4 my-5 border border-slate-100">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase text-slate-400">
                {dict.billToLabel}
              </p>
              <p className="text-base font-bold text-slate-900 mt-0.5 break-words">
                {draft.clientName.trim() || '—'}
              </p>
              <p className="text-xs text-slate-500 mt-0.5" dir="ltr">
                {draft.clientPhone.trim() || '—'}
              </p>
              {draft.clientAddress.trim() && (
                <p className="text-xs text-slate-500 mt-0.5">{draft.clientAddress}</p>
              )}
            </div>
            <div className="sm:text-end flex flex-col justify-center shrink-0">
              <p className="text-[11px] font-bold uppercase text-slate-400">
                {dict.balanceDueLabel}
              </p>
              <p className="text-xl font-extrabold text-emerald-700 mt-0.5" dir="ltr">
                {formatMoney(calc.balanceDue, calc.currency)}
              </p>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-xs">
                  <th className="py-2.5 text-start font-bold">{dict.colItem}</th>
                  <th className="py-2.5 text-center font-bold w-24">{dict.colQty}</th>
                  <th className="py-2.5 text-end font-bold w-24">{dict.colRate}</th>
                  <th className="py-2.5 text-end font-bold w-28">{dict.colTotal}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {draft.items.map((item) => {
                  const rowTotal = (Number(item.qty) || 0) * (Number(item.rate) || 0);
                  return (
                    <tr key={item.id}>
                      <td className="py-2.5 text-start font-medium text-slate-800 pe-2">
                        {item.desc.trim() || '—'}
                      </td>
                      <td className="py-2.5 text-center text-slate-600 whitespace-nowrap">
                        <span dir="ltr">{item.qty || 0}</span>{' '}
                        <span className="text-[11px] text-slate-400">{dict.units[item.unit]}</span>
                      </td>
                      <td className="py-2.5 text-end text-slate-600 whitespace-nowrap" dir="ltr">
                        {formatMoney(item.rate || 0, calc.currency)}
                      </td>
                      <td
                        className="py-2.5 text-end font-semibold text-slate-900 whitespace-nowrap"
                        dir="ltr"
                      >
                        {formatMoney(rowTotal, calc.currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Breakdown */}
          <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
            <div className="w-full sm:w-64 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>{dict.subtotalLabel}</span>
                <span className="font-semibold" dir="ltr">
                  {formatMoney(calc.subtotal, calc.currency)}
                </span>
              </div>

              {calc.discountAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>
                    {calc.discountType === 'percent'
                      ? `${dict.discountLabel} (${calc.discountInput}%)`
                      : dict.discountLabel}
                  </span>
                  <span className="font-semibold text-rose-600" dir="ltr">
                    - {formatMoney(calc.discountAmount, calc.currency)}
                  </span>
                </div>
              )}

              {calc.taxPercent > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>
                    {dict.taxLabel} ({calc.taxPercent}%)
                  </span>
                  <span className="font-semibold" dir="ltr">
                    + {formatMoney(calc.taxAmount, calc.currency)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                <span>{dict.grandTotalLabel}</span>
                <span dir="ltr">{formatMoney(calc.grandTotal, calc.currency)}</span>
              </div>

              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>
                  {dict.paidAmountLabel}
                  {paymentCount > 1 && (
                    <span className="text-[11px] ms-1 text-emerald-600">
                      (<span dir="ltr">{paymentCount}</span> {dict.wasooliPreviewCount})
                    </span>
                  )}
                </span>
                <span dir="ltr">{formatMoney(calc.paid, calc.currency)}</span>
              </div>

              <div className="flex justify-between text-base font-extrabold text-amber-800 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200/70">
                <span>{dict.balanceDueShort}</span>
                <span dir="ltr">{formatMoney(calc.balanceDue, calc.currency)}</span>
              </div>
            </div>
          </div>

          {/* Payment Details Box */}
          {hasAnyPayment && (
            <div className="mt-6 p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/70">
              <p className="text-xs font-extrabold text-emerald-800 uppercase mb-2.5 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{dict.previewPaymentHeading}</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {hasBank && (
                  <div className="bg-white rounded-lg p-2.5 border border-slate-200 sm:col-span-2">
                    <span className="font-extrabold text-slate-800 block">
                      {payments.bank.bankName || dict.bankAccountLabel}
                    </span>
                    <span className="text-slate-700 font-semibold block break-all" dir="ltr">
                      {payments.bank.iban}
                    </span>
                    {payments.bank.title && (
                      <span className="text-slate-500 text-[11px] block">
                        {payments.bank.title}
                      </span>
                    )}
                  </div>
                )}

                {hasJazzCash && (
                  <div className="bg-white rounded-lg p-2.5 border border-rose-200/70">
                    <span className="font-extrabold text-rose-700 block">
                      {dict.paymentJazzCash}
                    </span>
                    <span className="text-slate-700 font-semibold block" dir="ltr">
                      {payments.jc.number}
                    </span>
                    {payments.jc.title && (
                      <span className="text-slate-500 text-[11px] block">
                        {payments.jc.title}
                      </span>
                    )}
                  </div>
                )}

                {hasEasyPaisa && (
                  <div className="bg-white rounded-lg p-2.5 border border-emerald-200/70">
                    <span className="font-extrabold text-emerald-700 block">
                      {dict.paymentEasyPaisa}
                    </span>
                    <span className="text-slate-700 font-semibold block" dir="ltr">
                      {payments.ep.number}
                    </span>
                    {payments.ep.title && (
                      <span className="text-slate-500 text-[11px] block">
                        {payments.ep.title}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer Note & Branding */}
          <div className="mt-6 pt-4 border-t border-dashed border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>{draft.note.trim() || dict.thankYouNote}</span>
            <span className="font-semibold text-slate-400">{dict.poweredByText}</span>
          </div>
        </div>
      )}
    </div>
  );
}
