'use client';

import React, { useState } from 'react';
import { ChevronDown, CreditCard } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface PaymentMethodsEditorProps {
  collapsible?: boolean;
  defaultOpen?: boolean;
}

export function PaymentMethodsEditor({
  collapsible = false,
  defaultOpen = true,
}: PaymentMethodsEditorProps) {
  const { payments, updatePayments, profile, dict } = useApp();
  const [open, setOpen] = useState(defaultOpen);

  const isFreelancer = profile.mode === 'freelancer';
  const headingTitle = isFreelancer
    ? dict.paymentMethodsTitleFreelancer
    : dict.paymentMethodsTitle;

  const bankBlock = (
    <div
      className={`p-3.5 rounded-xl border ${
        isFreelancer
          ? 'bg-sky-50/50 border-sky-200/80 ring-1 ring-sky-200/50'
          : 'bg-slate-50 border-slate-200/80'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <label className="flex items-center gap-2.5 cursor-pointer select-none min-h-[32px]">
          <input
            type="checkbox"
            checked={payments.bank.enabled}
            onChange={(e) =>
              updatePayments({
                ...payments,
                bank: { ...payments.bank, enabled: e.target.checked },
              })
            }
            className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
          />
          <span className="text-xs font-extrabold text-slate-800">{dict.bankAccountLabel}</span>
        </label>
        {isFreelancer && (
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
            {dict.bankRecommendedBadge}
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          type="text"
          value={payments.bank.bankName}
          onChange={(e) =>
            updatePayments({
              ...payments,
              bank: { ...payments.bank, bankName: e.target.value },
            })
          }
          placeholder={dict.phBankName}
          className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        />
        <input
          type="text"
          value={payments.bank.title}
          onChange={(e) =>
            updatePayments({
              ...payments,
              bank: { ...payments.bank, title: e.target.value },
            })
          }
          placeholder={dict.phAccTitle}
          className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        />
        <input
          type="text"
          dir="ltr"
          value={payments.bank.iban}
          onChange={(e) =>
            updatePayments({
              ...payments,
              bank: { ...payments.bank, iban: e.target.value },
            })
          }
          placeholder={dict.phBankIban}
          className="sm:col-span-2 w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        />
      </div>
    </div>
  );

  const jazzCashBlock = (
    <div className="p-3.5 rounded-xl bg-rose-50/40 border border-rose-200/60">
      <label className="flex items-center gap-2.5 cursor-pointer select-none mb-2.5 min-h-[32px]">
        <input
          type="checkbox"
          checked={payments.jc.enabled}
          onChange={(e) =>
            updatePayments({
              ...payments,
              jc: { ...payments.jc, enabled: e.target.checked },
            })
          }
          className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
        />
        <span className="text-xs font-extrabold text-rose-700">{dict.paymentJazzCash}</span>
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          type="text"
          value={payments.jc.title}
          onChange={(e) =>
            updatePayments({
              ...payments,
              jc: { ...payments.jc, title: e.target.value },
            })
          }
          placeholder={dict.phAccTitle}
          className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        />
        <input
          type="text"
          dir="ltr"
          value={payments.jc.number}
          onChange={(e) =>
            updatePayments({
              ...payments,
              jc: { ...payments.jc, number: e.target.value },
            })
          }
          placeholder={dict.phJazzCashNumber}
          className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        />
      </div>
    </div>
  );

  const easyPaisaBlock = (
    <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/60">
      <label className="flex items-center gap-2.5 cursor-pointer select-none mb-2.5 min-h-[32px]">
        <input
          type="checkbox"
          checked={payments.ep.enabled}
          onChange={(e) =>
            updatePayments({
              ...payments,
              ep: { ...payments.ep, enabled: e.target.checked },
            })
          }
          className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
        />
        <span className="text-xs font-extrabold text-emerald-700">{dict.paymentEasyPaisa}</span>
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          type="text"
          value={payments.ep.title}
          onChange={(e) =>
            updatePayments({
              ...payments,
              ep: { ...payments.ep, title: e.target.value },
            })
          }
          placeholder={dict.phAccTitle}
          className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        />
        <input
          type="text"
          dir="ltr"
          value={payments.ep.number}
          onChange={(e) =>
            updatePayments({
              ...payments,
              ep: { ...payments.ep, number: e.target.value },
            })
          }
          placeholder={dict.phEasyPaisaNumber}
          className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        />
      </div>
    </div>
  );

  const body = (
    <div className="space-y-3.5">
      {isFreelancer ? (
        <>
          {bankBlock}
          {jazzCashBlock}
          {easyPaisaBlock}
        </>
      ) : (
        <>
          {jazzCashBlock}
          {easyPaisaBlock}
          {bankBlock}
        </>
      )}
    </div>
  );

  if (!collapsible) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <CreditCard className="w-4 h-4 text-teal-600 shrink-0" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">{headingTitle}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{dict.paymentMethodsSub}</p>
          </div>
        </div>
        {body}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full min-h-[56px] p-5 flex items-center justify-between text-start hover:bg-slate-50/70 transition-colors gap-3"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900">{headingTitle}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{dict.paymentMethodsSub}</p>
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && <div className="px-5 pb-5 border-t border-slate-100 pt-4">{body}</div>}
    </div>
  );
}
