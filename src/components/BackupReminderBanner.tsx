'use client';

import React from 'react';
import { Download, ShieldAlert, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function BackupReminderBanner() {
  const { showBackupReminder, dismissBackupReminder, exportJsonBackup, dict } = useApp();

  if (!showBackupReminder) return null;

  return (
    <div
      role="status"
      className="no-print bg-amber-50 border border-amber-200/90 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-extrabold text-amber-950">
            {dict.backupReminderTitle}
          </p>
          <p className="text-xs text-amber-900/80 mt-0.5 leading-relaxed">
            {dict.backupReminderDesc}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 justify-end">
        <button
          type="button"
          onClick={exportJsonBackup}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-sm"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{dict.backupReminderCta}</span>
        </button>
        <button
          type="button"
          onClick={dismissBackupReminder}
          aria-label={dict.backupReminderDismiss}
          title={dict.backupReminderDismiss}
          className="min-h-[44px] min-w-[44px] rounded-xl bg-amber-100/80 hover:bg-amber-200/80 text-amber-900 flex items-center justify-center transition-all"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
