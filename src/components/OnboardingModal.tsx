'use client';

import React, { useState } from 'react';
import { Briefcase, Check, ShieldCheck, Sprout, Store } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { BusinessMode } from '@/types';

export function OnboardingModal() {
  const { showOnboarding, profile, completeOnboarding, dismissOnboarding, dict } = useApp();
  const [selectedMode, setSelectedMode] = useState<BusinessMode>(profile.mode);
  const [bizName, setBizName] = useState('');

  if (!showOnboarding) return null;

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

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 my-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {dict.onboardingTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
              {dict.onboardingSubtitle}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = selectedMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMode(m.id)}
                className={`w-full text-start p-3.5 rounded-xl border-2 transition-all flex items-start gap-3 min-h-[68px] ${
                  active
                    ? 'border-emerald-600 bg-emerald-50/40 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${m.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-slate-900">{m.title}</span>
                    {active && (
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{m.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            {dict.onboardingBizNameLabel}
          </label>
          <input
            type="text"
            value={bizName}
            onChange={(e) => setBizName(e.target.value)}
            placeholder={dict.phBizName}
            className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>

        <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200/70">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>{dict.onboardingOfflineNote}</span>
        </div>

        <div className="mt-5 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={dismissOnboarding}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-all"
          >
            {dict.onboardingSkip}
          </button>
          <button
            type="button"
            onClick={() => completeOnboarding(selectedMode, bizName)}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-all"
          >
            {dict.onboardingContinue}
          </button>
        </div>
      </div>
    </div>
  );
}
