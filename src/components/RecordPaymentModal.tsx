'use client';

import React, { useEffect, useState } from 'react';
import { Banknote, Building2, CheckCircle2, Smartphone, Wallet, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatMoney } from '@/lib/calculations';
import type { InvoiceRecord, PaymentMethod } from '@/types';

interface RecordPaymentModalProps {
  invoice: InvoiceRecord | null;
  onClose: () => void;
}

export function RecordPaymentModal({ invoice, onClose }: RecordPaymentModalProps) {
  const { dict, recordInvoicePayment } = useApp();

  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!invoice) return;
    setAmount(invoice.balanceDue > 0 ? String(invoice.balanceDue) : '');
    setMethod('cash');
    setDate(new Date().toISOString().split('T')[0]);
    setNote('');
  }, [invoice]);

  if (!invoice) return null;

  const methods: {
    id: PaymentMethod;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'cash', label: dict.paymentMethodCash, icon: Banknote },
    { id: 'jazzcash', label: dict.paymentMethodJazzCash, icon: Smartphone },
    { id: 'easypaisa', label: dict.paymentMethodEasyPaisa, icon: Wallet },
    { id: 'bank', label: dict.paymentMethodBank, icon: Building2 },
  ];

  function getMethodLabel(m: PaymentMethod): string {
    switch (m) {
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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!invoice) return;
    const numAmount = parseFloat(amount);
    const ok = recordInvoicePayment(invoice.id, {
      amount: numAmount,
      date,
      method,
      note,
    });
    if (ok) {
      onClose();
    }
  }

  const remaining = Math.max(0, invoice.balanceDue);
  const halfRemaining = remaining > 0 ? Number((remaining / 2).toFixed(2)) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 my-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold text-slate-900">{dict.wasooliModalTitle}</h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{dict.wasooliSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.btnCancel}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Invoice Summary Strip */}
        <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-900 truncate">{invoice.clientName}</span>
            <span className="font-bold text-emerald-700 shrink-0" dir="ltr">
              {invoice.invoiceNumber}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70 text-xs">
            <div>
              <span className="text-[10px] text-slate-500 block">{dict.thTotal}</span>
              <span className="font-bold text-slate-900" dir="ltr">
                {formatMoney(invoice.grandTotal, invoice.currency)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">{dict.thPaid}</span>
              <span className="font-bold text-emerald-700" dir="ltr">
                {formatMoney(invoice.paid, invoice.currency)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">{dict.thDue}</span>
              <span className="font-bold text-amber-600" dir="ltr">
                {formatMoney(remaining, invoice.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="text-xs font-semibold text-slate-600">
                {dict.wasooliAmountLabel} ({invoice.currency})
              </label>
              {remaining > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAmount(String(halfRemaining))}
                    className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold"
                  >
                    {dict.wasooliQuickHalf}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmount(String(remaining))}
                    className="px-2 py-0.5 rounded-md bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[11px] font-bold"
                  >
                    {dict.wasooliQuickFull}
                  </button>
                </div>
              )}
            </div>
            <input
              type="number"
              min="0.01"
              step="any"
              required
              dir="ltr"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-emerald-300 bg-emerald-50/30 px-3.5 py-2.5 text-base font-bold text-slate-900 text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {dict.wasooliMethodLabel}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {methods.map((m) => {
                const Icon = m.icon;
                const active = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      active
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.wasooliDateLabel}
              </label>
              <input
                type="date"
                dir="ltr"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 py-2 text-sm text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {dict.wasooliNoteLabel}
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={dict.phWasooliNote}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-all"
            >
              {dict.btnCancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-all inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{dict.wasooliSaveBtn}</span>
            </button>
          </div>
        </form>

        {/* Previous Payments History */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-700 mb-2">
            {dict.wasooliHistoryTitle}{' '}
            <span dir="ltr" className="text-slate-400">
              ({invoice.payments?.length || 0})
            </span>
          </h4>
          {!invoice.payments || invoice.payments.length === 0 ? (
            <p className="text-xs text-slate-400">{dict.wasooliNoHistory}</p>
          ) : (
            <div className="space-y-1.5 max-h-36 overflow-y-auto pe-1">
              {invoice.payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        {getMethodLabel(p.method)}
                      </span>
                      <span className="text-slate-500 text-[11px]" dir="ltr">
                        {p.date}
                      </span>
                    </div>
                    {p.note && <p className="text-[11px] text-slate-600 truncate mt-0.5">{p.note}</p>}
                  </div>
                  <span className="font-bold text-emerald-700 shrink-0" dir="ltr">
                    +{formatMoney(p.amount, invoice.currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
