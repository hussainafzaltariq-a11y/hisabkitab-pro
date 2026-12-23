'use client';

import React, { useMemo, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  FileBarChart2,
  FileText,
  MessageCircle,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  buildWhatsAppUrl,
  computeCurrencyTotals,
  formatMoney,
  groupCustomerLedgers,
} from '@/lib/calculations';
import {
  buildWhatsAppCustomerStatement,
  buildWhatsAppReminderMessage,
} from '@/lib/i18n';
import { CROP_SEASONS } from '@/lib/seed';
import type {
  CropSeasonId,
  CustomerLedgerSummary,
  InvoiceRecord,
  KhataFilter,
  KhataSubTab,
} from '@/types';
import { BackupReminderBanner } from './BackupReminderBanner';
import { ConfirmModal } from './ConfirmModal';
import { RecordPaymentModal } from './RecordPaymentModal';

function CurrencyTotalsList({ totals }: { totals: Record<string, number> }) {
  const entries = Object.entries(totals).filter(([, val]) => val > 0);
  if (entries.length === 0) {
    return <div>PKR 0</div>;
  }
  return (
    <>
      {entries.map(([curr, val]) => (
        <div key={curr}>{formatMoney(val, curr)}</div>
      ))}
    </>
  );
}

export function KhataView() {
  const {
    lang,
    dict,
    profile,
    payments,
    invoices,
    markInvoicePaid,
    loadInvoiceIntoEditor,
    deleteInvoice,
  } = useApp();

  const [subTab, setSubTab] = useState<KhataSubTab>('bills');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<KhataFilter>('all');
  const [seasonFilter, setSeasonFilter] = useState<CropSeasonId | 'all'>('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [wasooliInvoiceId, setWasooliInvoiceId] = useState<string | null>(null);
  const [expandedCustomerKey, setExpandedCustomerKey] = useState<string | null>(null);

  const isAgri = profile.mode === 'agri';

  const totals = useMemo(() => computeCurrencyTotals(invoices), [invoices]);

  const seasonScopedInvoices = useMemo(() => {
    if (!isAgri || seasonFilter === 'all') return invoices;
    return invoices.filter((rec) => rec.cropSeason === seasonFilter);
  }, [invoices, isAgri, seasonFilter]);

  const filteredBills = useMemo(() => {
    const q = search.toLowerCase().trim();
    return seasonScopedInvoices.filter((rec) => {
      const isPaid = rec.status === 'paid' || rec.balanceDue <= 0;
      const matchesStatus =
        filter === 'all' || (filter === 'paid' && isPaid) || (filter === 'pending' && !isPaid);
      const matchesQuery =
        !q ||
        rec.clientName.toLowerCase().includes(q) ||
        rec.invoiceNumber.toLowerCase().includes(q) ||
        rec.clientPhone.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [filter, search, seasonScopedInvoices]);

  const allCustomers = useMemo(
    () => groupCustomerLedgers(seasonScopedInvoices),
    [seasonScopedInvoices]
  );

  const filteredCustomers = useMemo(() => {
    const q = search.toLowerCase().trim();
    return allCustomers.filter((cust) => {
      const matchesStatus =
        filter === 'all' ||
        (filter === 'pending' && cust.hasPending) ||
        (filter === 'paid' && !cust.hasPending);
      const matchesQuery =
        !q ||
        cust.clientName.toLowerCase().includes(q) ||
        cust.clientPhone.toLowerCase().includes(q) ||
        cust.normalizedPhone.includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [allCustomers, filter, search]);

  const activeWasooliInvoice = useMemo(
    () => (wasooliInvoiceId ? invoices.find((r) => r.id === wasooliInvoiceId) || null : null),
    [invoices, wasooliInvoiceId]
  );

  function handleSendReminder(rec: InvoiceRecord) {
    const msg = buildWhatsAppReminderMessage({
      lang,
      bizName: profile.name.trim() || dict.defaultBizName,
      record: rec,
      payments,
    });
    const url = buildWhatsAppUrl(rec.clientPhone, msg);
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function handleSendCustomerStatement(cust: CustomerLedgerSummary) {
    const pendingInvNumbers = cust.invoices
      .filter((inv) => inv.status !== 'paid' && inv.balanceDue > 0)
      .map((inv) => inv.invoiceNumber);

    const msg = buildWhatsAppCustomerStatement({
      lang,
      bizName: profile.name.trim() || dict.defaultBizName,
      clientName: cust.clientName,
      billedByCurrency: cust.billedByCurrency,
      receivedByCurrency: cust.receivedByCurrency,
      dueByCurrency: cust.dueByCurrency,
      pendingInvoiceNumbers: pendingInvNumbers,
      payments,
    });

    const url = buildWhatsAppUrl(cust.clientPhone, msg);
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function renderStatusBadge(rec: InvoiceRecord) {
    const isPaid = rec.status === 'paid' || rec.balanceDue <= 0;
    const isPartial = !isPaid && rec.paid > 0;
    const cls = isPaid
      ? 'bg-emerald-100 text-emerald-800'
      : isPartial
        ? 'bg-sky-100 text-sky-800'
        : 'bg-amber-100 text-amber-800';
    const text = isPaid ? dict.statusPaid : isPartial ? dict.statusPartial : dict.statusUnpaid;
    return <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${cls}`}>{text}</span>;
  }

  return (
    <section id="view-khata" className="no-print space-y-5">
      {/* 7-Day Backup Reminder Banner */}
      <BackupReminderBanner />

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-500 uppercase">{dict.summaryBilled}</p>
            <div className="mt-1.5 text-xl font-extrabold text-slate-900 space-y-0.5" dir="ltr">
              <CurrencyTotalsList totals={totals.billed} />
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <FileBarChart2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-200/80 shadow-sm p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-emerald-700 uppercase">{dict.summaryReceived}</p>
            <div className="mt-1.5 text-xl font-extrabold text-emerald-700 space-y-0.5" dir="ltr">
              <CurrencyTotalsList totals={totals.received} />
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200/80 shadow-sm p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-amber-700 uppercase">{dict.summaryPending}</p>
            <div className="mt-1.5 text-xl font-extrabold text-amber-600 space-y-0.5" dir="ltr">
              <CurrencyTotalsList totals={totals.pending} />
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Sub-Tab Switcher: All Bills vs Customers / Party-Wise Ledger */}
      <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80 max-w-md">
        <button
          type="button"
          onClick={() => setSubTab('bills')}
          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            subTab === 'bills'
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span>{dict.khataTabBills}</span>
          <span
            dir="ltr"
            className={`px-2 py-0.5 text-[11px] rounded-full font-bold ${
              subTab === 'bills' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
            }`}
          >
            {seasonScopedInvoices.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('customers')}
          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            subTab === 'customers'
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>{dict.khataTabCustomers}</span>
          <span
            dir="ltr"
            className={`px-2 py-0.5 text-[11px] rounded-full font-bold ${
              subTab === 'customers'
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-slate-200 text-slate-600'
            }`}
          >
            {allCustomers.length}
          </span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 md:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={dict.phSearchKhata}
            className="w-full min-h-[44px] rounded-xl border border-slate-200 ps-10 pe-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Crop Season Filter ONLY in Agri Mode (RULES.md §3) */}
          {isAgri && (
            <select
              value={seasonFilter}
              onChange={(e) => setSeasonFilter(e.target.value as CropSeasonId | 'all')}
              className="min-h-[44px] rounded-xl border border-lime-300 bg-lime-50 px-3 py-2 text-xs font-bold text-lime-900 focus:outline-none"
            >
              <option value="all">{dict.filterAllSeasons}</option>
              {CROP_SEASONS.map((season) => (
                <option key={season} value={season}>
                  {dict.cropSeasons[season]}
                </option>
              ))}
            </select>
          )}

          {(['all', 'pending', 'paid'] as KhataFilter[]).map((key) => {
            const label =
              key === 'all'
                ? dict.filterAll
                : key === 'pending'
                  ? dict.filterPending
                  : dict.filterPaid;
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== SUB-TAB 1: ALL BILLS ==================== */}
      {subTab === 'bills' && (
        <>
          {filteredBills.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm py-12 px-4 text-center">
              <p className="text-slate-500 text-sm font-medium">{dict.emptyKhata}</p>
            </div>
          ) : (
            <>
              {/* Mobile-First Cards (< md) */}
              <div className="md:hidden space-y-3">
                {filteredBills.map((rec) => {
                  const isPaid = rec.status === 'paid' || rec.balanceDue <= 0;
                  return (
                    <div
                      key={rec.id}
                      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{rec.clientName}</div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
                            <span className="font-semibold text-slate-700" dir="ltr">
                              {rec.invoiceNumber}
                            </span>
                            <span dir="ltr">{rec.date}</span>
                            {rec.payments && rec.payments.length > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold">
                                <span dir="ltr">{rec.payments.length}</span> {dict.wasooliPreviewCount}
                              </span>
                            )}
                          </div>
                          {isAgri && rec.mode === 'agri' && (
                            <span className="inline-block mt-1 px-2 py-0.5 rounded bg-lime-100 text-lime-900 text-[10px] font-bold">
                              {dict.cropSeasons[rec.cropSeason]}
                            </span>
                          )}
                        </div>
                        {renderStatusBadge(rec)}
                      </div>

                      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[10px]">{dict.thTotal}</span>
                          <span className="font-bold text-slate-900" dir="ltr">
                            {formatMoney(rec.grandTotal, rec.currency)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">{dict.thPaid}</span>
                          <span className="font-bold text-emerald-700" dir="ltr">
                            {formatMoney(rec.paid, rec.currency)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">{dict.thDue}</span>
                          <span
                            className={`font-bold ${isPaid ? 'text-slate-400' : 'text-amber-600'}`}
                            dir="ltr"
                          >
                            {formatMoney(rec.balanceDue, rec.currency)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!isPaid && (
                          <button
                            type="button"
                            onClick={() => setWasooliInvoiceId(rec.id)}
                            className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5"
                          >
                            <Banknote className="w-3.5 h-3.5 shrink-0" />
                            <span>{dict.btnRecordPayment}</span>
                          </button>
                        )}
                        {!isPaid && (
                          <button
                            type="button"
                            onClick={() => handleSendReminder(rec)}
                            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 text-emerald-800 text-xs font-bold transition-all inline-flex items-center justify-center gap-1"
                          >
                            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{dict.btnReminder}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => loadInvoiceIntoEditor(rec.id)}
                          className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5 shrink-0" />
                          <span>{dict.btnView}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(rec.id)}
                          aria-label={dict.btnDelete}
                          className="min-h-[44px] px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition-all inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{dict.btnDelete}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Ledger Table */}
              <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-start">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                      <tr>
                        <th className="px-5 py-3.5 text-start">{dict.thInvoice}</th>
                        <th className="px-5 py-3.5 text-start">{dict.thClient}</th>
                        <th className="px-5 py-3.5 text-end">{dict.thTotal}</th>
                        <th className="px-5 py-3.5 text-end">{dict.thPaid}</th>
                        <th className="px-5 py-3.5 text-end">{dict.thDue}</th>
                        <th className="px-5 py-3.5 text-center">{dict.thStatus}</th>
                        <th className="px-5 py-3.5 text-center">{dict.thActions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredBills.map((rec) => {
                        const isPaid = rec.status === 'paid' || rec.balanceDue <= 0;
                        return (
                          <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="px-5 py-4 whitespace-nowrap">
                              <div className="font-bold text-slate-900" dir="ltr">
                                {rec.invoiceNumber}
                              </div>
                              <div className="text-xs text-slate-400" dir="ltr">
                                {rec.date}
                              </div>
                              {isAgri && rec.mode === 'agri' && (
                                <span className="inline-block mt-1 px-2 py-0.5 rounded bg-lime-100 text-lime-900 text-[10px] font-bold">
                                  {dict.cropSeasons[rec.cropSeason]}
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-4">
                              <div className="font-semibold text-slate-800">{rec.clientName}</div>
                              <div className="text-xs text-slate-400" dir="ltr">
                                {rec.clientPhone || '—'}
                              </div>
                            </td>
                            <td
                              className="px-5 py-4 text-end font-semibold text-slate-900 whitespace-nowrap"
                              dir="ltr"
                            >
                              {formatMoney(rec.grandTotal, rec.currency)}
                            </td>
                            <td
                              className="px-5 py-4 text-end font-semibold text-emerald-700 whitespace-nowrap"
                              dir="ltr"
                            >
                              <div>{formatMoney(rec.paid, rec.currency)}</div>
                              {rec.payments && rec.payments.length > 0 && (
                                <div className="text-[10px] text-slate-400 font-medium">
                                  {rec.payments.length} {dict.wasooliPreviewCount}
                                </div>
                              )}
                            </td>
                            <td
                              className={`px-5 py-4 text-end font-bold whitespace-nowrap ${
                                isPaid ? 'text-slate-400' : 'text-amber-600'
                              }`}
                              dir="ltr"
                            >
                              {formatMoney(rec.balanceDue, rec.currency)}
                            </td>
                            <td className="px-5 py-4 text-center whitespace-nowrap">
                              {renderStatusBadge(rec)}
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                              <div className="flex items-center justify-center gap-1.5">
                                {!isPaid && (
                                  <button
                                    type="button"
                                    onClick={() => setWasooliInvoiceId(rec.id)}
                                    className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all"
                                  >
                                    {dict.btnRecordPayment}
                                  </button>
                                )}
                                {!isPaid && (
                                  <button
                                    type="button"
                                    onClick={() => markInvoicePaid(rec.id)}
                                    className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-all"
                                  >
                                    {dict.btnMarkPaid}
                                  </button>
                                )}
                                {!isPaid && (
                                  <button
                                    type="button"
                                    onClick={() => handleSendReminder(rec)}
                                    className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366]/25 text-emerald-800 text-xs font-bold transition-all"
                                  >
                                    {dict.btnReminder}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => loadInvoiceIntoEditor(rec.id)}
                                  className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all"
                                >
                                  {dict.btnView}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingDeleteId(rec.id)}
                                  className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition-all"
                                >
                                  {dict.btnDelete}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* ==================== SUB-TAB 2: PARTY-WISE CUSTOMER LEDGER ==================== */}
      {subTab === 'customers' && (
        <>
          {filteredCustomers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm py-12 px-4 text-center">
              <p className="text-slate-500 text-sm font-medium">{dict.emptyCustomers}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredCustomers.map((cust) => {
                const isExpanded = expandedCustomerKey === cust.key;
                return (
                  <div
                    key={cust.key}
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-slate-900 truncate">
                          {cust.clientName}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5" dir="ltr">
                          {cust.clientPhone || '—'}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] font-semibold text-slate-600">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100">
                            {dict.customerBillsCount}:{' '}
                            <span dir="ltr" className="font-bold text-slate-900">
                              {cust.invoiceCount}
                            </span>
                          </span>
                          {cust.pendingCount > 0 && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                              {dict.customerPendingCount}:{' '}
                              <span dir="ltr" className="font-bold">
                                {cust.pendingCount}
                              </span>
                            </span>
                          )}
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                          cust.hasPending
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {cust.hasPending ? dict.statusUnpaid : dict.statusPaid}
                      </span>
                    </div>

                    {/* Customer Financial Totals */}
                    <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <div className="min-w-0">
                        <span className="text-[10px] font-semibold text-slate-500 block">
                          {dict.customerTotalBilled}
                        </span>
                        <div className="font-bold text-slate-900 mt-0.5 space-y-0.5" dir="ltr">
                          <CurrencyTotalsList totals={cust.billedByCurrency} />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-semibold text-slate-500 block">
                          {dict.customerTotalReceived}
                        </span>
                        <div className="font-bold text-emerald-700 mt-0.5 space-y-0.5" dir="ltr">
                          <CurrencyTotalsList totals={cust.receivedByCurrency} />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-semibold text-slate-500 block">
                          {dict.customerNetDue}
                        </span>
                        <div
                          className={`font-extrabold mt-0.5 space-y-0.5 ${
                            cust.hasPending ? 'text-amber-600' : 'text-slate-400'
                          }`}
                          dir="ltr"
                        >
                          <CurrencyTotalsList totals={cust.dueByCurrency} />
                        </div>
                      </div>
                    </div>

                    {/* Customer Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSendCustomerStatement(cust)}
                        className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>{dict.btnCustomerRemind}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCustomerKey(isExpanded ? null : cust.key)
                        }
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all inline-flex items-center gap-1"
                      >
                        <span>{isExpanded ? dict.btnHideBills : dict.btnShowBills}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {/* Expanded Party Bills List */}
                    {isExpanded && (
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        {cust.invoices.map((inv) => {
                          const invPaid = inv.status === 'paid' || inv.balanceDue <= 0;
                          return (
                            <div
                              key={inv.id}
                              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-slate-900" dir="ltr">
                                    {inv.invoiceNumber}
                                  </span>
                                  <span className="text-slate-400" dir="ltr">
                                    {inv.date}
                                  </span>
                                </div>
                                <div className="mt-0.5 text-[11px] text-slate-600" dir="ltr">
                                  {formatMoney(inv.grandTotal, inv.currency)} • {dict.thDue}:{' '}
                                  <span
                                    className={
                                      invPaid ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'
                                    }
                                  >
                                    {formatMoney(inv.balanceDue, inv.currency)}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                {!invPaid && (
                                  <button
                                    type="button"
                                    onClick={() => setWasooliInvoiceId(inv.id)}
                                    className="min-h-[36px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                                  >
                                    {dict.btnRecordPayment}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => loadInvoiceIntoEditor(inv.id)}
                                  className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold"
                                >
                                  {dict.btnView}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Partial Payment (Wasooli) Modal */}
      <RecordPaymentModal
        invoice={activeWasooliInvoice}
        onClose={() => setWasooliInvoiceId(null)}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={pendingDeleteId !== null}
        title={dict.deleteModalTitle}
        description={dict.deleteModalDesc}
        cancelLabel={dict.btnCancel}
        confirmLabel={dict.btnConfirmDelete}
        variant="danger"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) {
            deleteInvoice(pendingDeleteId);
          }
          setPendingDeleteId(null);
        }}
      />
    </section>
  );
}
