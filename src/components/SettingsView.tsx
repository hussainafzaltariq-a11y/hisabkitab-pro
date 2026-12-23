'use client';

import React, { useId, useState } from 'react';
import {
  Briefcase,
  Check,
  Database,
  Download,
  FileSpreadsheet,
  Plus,
  RotateCcw,
  Sprout,
  Store,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { MODE_UNITS } from '@/lib/seed';
import type { BackupPayload, BusinessMode, UnitKey } from '@/types';
import { BackupReminderBanner } from './BackupReminderBanner';
import { ConfirmModal } from './ConfirmModal';
import { LogoUploader } from './LogoUploader';
import { PaymentMethodsEditor } from './PaymentMethodsEditor';

export function SettingsView() {
  const {
    dict,
    profile,
    updateProfile,
    switchBusinessMode,
    catalog,
    addCatalogItem,
    updateCatalogItem,
    deleteCatalogItem,
    resetModeCatalog,
    exportJsonBackup,
    parseBackupJson,
    restoreJsonBackup,
    exportKhataCsv,
    lastBackupAt,
    showToast,
  } = useApp();

  const restoreInputId = useId();
  const isAgri = profile.mode === 'agri';
  const modeUnits = MODE_UNITS[profile.mode];
  const modeCatalog = catalog.filter((item) => item.mode === profile.mode);

  const [newNameUr, setNewNameUr] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [newUnit, setNewUnit] = useState<UnitKey>(modeUnits[0]);
  const [newCashRate, setNewCashRate] = useState('');
  const [newCreditRate, setNewCreditRate] = useState('');
  const [pendingRestore, setPendingRestore] = useState<BackupPayload | null>(null);

  const modes: {
    id: BusinessMode;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }[] = [
    {
      id: 'shop',
      title: dict.modeShopTitle,
      desc: dict.modeShopDesc,
      icon: Store,
      accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    },
    {
      id: 'agri',
      title: dict.modeAgriTitle,
      desc: dict.modeAgriDesc,
      icon: Sprout,
      accent: 'text-lime-800 bg-lime-50 border-lime-200',
    },
    {
      id: 'freelancer',
      title: dict.modeFreelancerTitle,
      desc: dict.modeFreelancerDesc,
      icon: Briefcase,
      accent: 'text-sky-800 bg-sky-50 border-sky-200',
    },
  ];

  function handleModeSelect(mode: BusinessMode) {
    switchBusinessMode(mode);
    setNewUnit(MODE_UNITS[mode][0]);
  }

  function handleAddCatalog(e: React.FormEvent) {
    e.preventDefault();
    const ur = newNameUr.trim();
    const en = newNameEn.trim();
    if (!ur && !en) return;

    const unitToSave = modeUnits.includes(newUnit) ? newUnit : modeUnits[0];
    addCatalogItem({
      mode: profile.mode,
      nameUr: ur || en,
      nameEn: en || ur,
      unit: unitToSave,
      cashRate: Math.max(0, parseFloat(newCashRate) || 0),
      ...(isAgri
        ? { creditRate: Math.max(0, parseFloat(newCreditRate) || parseFloat(newCashRate) || 0) }
        : {}),
    });

    setNewNameUr('');
    setNewNameEn('');
    setNewCashRate('');
    setNewCreditRate('');
  }

  function handleRestoreFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseBackupJson(text);
      if (!parsed) {
        showToast(dict.toastBackupInvalid, 'error');
        return;
      }
      setPendingRestore(parsed);
    };
    reader.readAsText(file);
  }

  return (
    <section id="view-settings" className="no-print space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">{dict.settingsTitle}</h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{dict.settingsSubtitle}</p>
      </div>

      {/* 7-Day Backup Reminder Banner */}
      <BackupReminderBanner />

      {/* 1. Business Mode Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6">
        <h3 className="text-sm font-bold text-slate-900">{dict.settingsModeTitle}</h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-4">{dict.settingsModeSub}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = profile.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeSelect(m.id)}
                className={`text-start p-4 rounded-xl border-2 transition-all flex flex-col gap-2.5 min-h-[120px] ${
                  active
                    ? 'border-emerald-600 bg-emerald-50/40 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between w-full gap-2">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${m.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  {active && (
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">{m.title}</div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{m.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Data Backup, Restore & CSV Export */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">{dict.settingsDataTitle}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{dict.settingsDataSub}</p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
            {dict.dataOfflineBadge}
          </span>
        </div>

        <p className="text-xs text-slate-500 mb-3">
          <span>{dict.lastBackupLabel}</span>{' '}
          <span className="font-semibold text-slate-700" dir="ltr">
            {lastBackupAt ? lastBackupAt.split('T')[0] : dict.lastBackupNever}
          </span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={exportJsonBackup}
            className="min-h-[48px] px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{dict.btnExportJson}</span>
          </button>

          <label
            htmlFor={restoreInputId}
            className="cursor-pointer min-h-[48px] px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span>{dict.btnImportJson}</span>
          </label>
          <input
            id={restoreInputId}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleRestoreFile}
          />

          <button
            type="button"
            onClick={exportKhataCsv}
            className="min-h-[48px] px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{dict.btnExportCsv}</span>
          </button>
        </div>
      </div>

      {/* 3. Mode-Scoped Item / Service Catalog Manager */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">{dict.settingsCatalogTitle}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{dict.settingsCatalogSub}</p>
          </div>
          <button
            type="button"
            onClick={() => resetModeCatalog(profile.mode)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{dict.btnResetCatalog}</span>
          </button>
        </div>

        {/* Add New Item Form */}
        <form
          onSubmit={handleAddCatalog}
          className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 mb-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
        >
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              {dict.catalogNameUr}
            </label>
            <input
              type="text"
              value={newNameUr}
              onChange={(e) => setNewNameUr(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              {dict.catalogNameEn}
            </label>
            <input
              type="text"
              dir="ltr"
              value={newNameEn}
              onChange={(e) => setNewNameEn(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              {dict.catalogUnit}
            </label>
            <select
              value={modeUnits.includes(newUnit) ? newUnit : modeUnits[0]}
              onChange={(e) => setNewUnit(e.target.value as UnitKey)}
              className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold focus:outline-none"
            >
              {modeUnits.map((u) => (
                <option key={u} value={u}>
                  {dict.units[u]}
                </option>
              ))}
            </select>
          </div>
          <div className={isAgri ? 'sm:col-span-2' : 'sm:col-span-2'}>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              {isAgri ? dict.catalogCashRate : dict.catalogRate}
            </label>
            <input
              type="number"
              min="0"
              step="any"
              dir="ltr"
              value={newCashRate}
              onChange={(e) => setNewCashRate(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-start focus:outline-none"
            />
          </div>
          {isAgri && (
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-amber-800 mb-1">
                {dict.catalogCreditRate}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                dir="ltr"
                value={newCreditRate}
                onChange={(e) => setNewCreditRate(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-amber-200 bg-amber-50/40 px-3 py-2 text-xs text-start focus:outline-none"
              />
            </div>
          )}
          <div className={isAgri ? 'sm:col-span-12' : 'sm:col-span-2'}>
            <button
              type="submit"
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{dict.btnAddCatalogItem}</span>
            </button>
          </div>
        </form>

        {/* Editable Catalog Rows */}
        <div className="space-y-2.5">
          {modeCatalog.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl border border-slate-200/80 bg-white"
            >
              <div className="col-span-12 sm:col-span-3">
                <input
                  type="text"
                  value={item.nameUr}
                  onChange={(e) => updateCatalogItem(item.id, { nameUr: e.target.value })}
                  aria-label={dict.catalogNameUr}
                  className="w-full min-h-[40px] rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                />
              </div>
              <div className="col-span-12 sm:col-span-3">
                <input
                  type="text"
                  dir="ltr"
                  value={item.nameEn}
                  onChange={(e) => updateCatalogItem(item.id, { nameEn: e.target.value })}
                  aria-label={dict.catalogNameEn}
                  className="w-full min-h-[40px] rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-start"
                />
              </div>
              <div className="col-span-4 sm:col-span-2">
                <select
                  value={item.unit}
                  onChange={(e) =>
                    updateCatalogItem(item.id, { unit: e.target.value as UnitKey })
                  }
                  className="w-full min-h-[40px] rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold bg-white"
                >
                  {modeUnits.map((u) => (
                    <option key={u} value={u}>
                      {dict.units[u]}
                    </option>
                  ))}
                </select>
              </div>
              <div className={isAgri ? 'col-span-3 sm:col-span-1' : 'col-span-6 sm:col-span-3'}>
                <input
                  type="number"
                  min="0"
                  step="any"
                  dir="ltr"
                  value={item.cashRate}
                  aria-label={isAgri ? dict.catalogCashRate : dict.catalogRate}
                  onChange={(e) =>
                    updateCatalogItem(item.id, { cashRate: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full min-h-[40px] rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-start font-semibold"
                />
              </div>
              {isAgri && (
                <div className="col-span-3 sm:col-span-2">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    dir="ltr"
                    value={item.creditRate ?? item.cashRate}
                    aria-label={dict.catalogCreditRate}
                    onChange={(e) =>
                      updateCatalogItem(item.id, {
                        creditRate: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full min-h-[40px] rounded-lg border border-amber-200 bg-amber-50/40 px-2 py-1.5 text-xs text-start font-semibold text-amber-900"
                  />
                </div>
              )}
              <div className="col-span-2 sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => deleteCatalogItem(item.id)}
                  aria-label={dict.btnDelete}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Business Profile & Logo */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">{dict.businessDetails}</h3>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
            {dict.autoSavedBadge}
          </span>
        </div>

        <LogoUploader />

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
              className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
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
              className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-start focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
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
              className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
        </div>
      </div>

      {/* 5. Payment Methods */}
      <PaymentMethodsEditor collapsible={false} />

      {/* Confirm Restore Modal */}
      <ConfirmModal
        open={pendingRestore !== null}
        title={dict.restoreModalTitle}
        description={dict.restoreModalDesc}
        cancelLabel={dict.btnCancel}
        confirmLabel={dict.btnConfirmRestore}
        variant="primary"
        onCancel={() => setPendingRestore(null)}
        onConfirm={() => {
          if (pendingRestore) {
            restoreJsonBackup(pendingRestore);
          }
          setPendingRestore(null);
        }}
      />
    </section>
  );
}
