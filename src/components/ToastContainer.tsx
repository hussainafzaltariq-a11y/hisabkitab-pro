'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';

export function ToastContainer() {
  const { toasts } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="no-print fixed bottom-36 md:bottom-20 inset-x-4 sm:inset-x-auto sm:end-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm sm:w-auto"
    >
      {toasts.map((toast) => {
        const colorClass =
          toast.type === 'success'
            ? 'bg-emerald-600 text-white'
            : toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-slate-900 text-white';

        return (
          <div
            key={toast.id}
            className={`toast-enter pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-semibold flex items-center gap-2 ${colorClass}`}
          >
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
