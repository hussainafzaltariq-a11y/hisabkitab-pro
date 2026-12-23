'use client';

import React from 'react';
import {
  BookOpen,
  Briefcase,
  FilePlus2,
  FileText,
  Languages,
  Settings,
  Sprout,
  Store,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { ActiveTab } from '@/types';

export function Navbar() {
  const { activeTab, setActiveTab, toggleLanguage, dict, profile, invoices } = useApp();

  const isAgri = profile.mode === 'agri';
  const modeLabel =
    profile.mode === 'agri'
      ? dict.modeAgriBadge
      : profile.mode === 'freelancer'
        ? dict.modeFreelancerBadge
        : dict.modeShopBadge;

  const ModeIcon =
    profile.mode === 'agri'
      ? Sprout
      : profile.mode === 'freelancer'
        ? Briefcase
        : Store;

  const tabs: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'invoice', label: dict.tabInvoice, icon: FilePlus2 },
    { id: 'khata', label: dict.tabKhata, icon: BookOpen, badge: invoices.length },
    { id: 'settings', label: dict.tabSettings, icon: Settings },
  ];

  return (
    <>
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-2 sm:gap-3">
            {/* Brand Logo */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md shrink-0 ${
                  isAgri
                    ? 'bg-gradient-to-br from-emerald-600 to-lime-700 shadow-emerald-700/20'
                    : 'bg-gradient-to-br from-emerald-500 to-teal-700 shadow-emerald-600/20'
                }`}
              >
                {isAgri ? <Sprout className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 leading-tight truncate">
                  {isAgri ? dict.appNameAgri : dict.appName}
                </h1>
                <p className="text-[11px] font-medium text-slate-500 hidden sm:block truncate">
                  {isAgri ? dict.appTaglineAgri : dict.appTagline}
                </p>
              </div>
            </div>

            {/* Desktop Center Tabs */}
            <nav className="hidden md:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                      active
                        ? 'bg-white text-emerald-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && (
                      <span
                        dir="ltr"
                        className="px-2 py-0.5 text-xs rounded-full bg-emerald-100 text-emerald-700 font-bold"
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: Active Mode Pill + Language Switch */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/70 text-xs font-bold transition-all"
              >
                <ModeIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{modeLabel}</span>
              </button>

              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold shadow-sm transition-all active:scale-95"
              >
                <Languages className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{dict.langSwitchLabel}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sticky Bottom Navigation Bar (44px+ tap targets, zero horizontal overflow) */}
      <nav className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-lg px-2 py-1.5">
        <div className="grid grid-cols-3 gap-1.5 max-w-md mx-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[48px] px-2 py-1.5 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-1">
                  <Icon className="w-4 h-4 shrink-0" />
                  {tab.badge !== undefined && (
                    <span
                      dir="ltr"
                      className={`px-1.5 py-0.2 text-[10px] rounded-full font-bold ${
                        active ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span className="truncate max-w-full">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
