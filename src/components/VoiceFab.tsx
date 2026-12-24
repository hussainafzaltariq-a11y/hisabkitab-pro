'use client';

import React from 'react';
import { Mic } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface VoiceFabProps {
  onOpen: () => void;
}

export function VoiceFab({ onOpen }: VoiceFabProps) {
  const { dict } = useApp();

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={dict.voiceFabLabel}
      className="no-print fixed bottom-20 end-4 md:bottom-6 md:end-6 z-40 min-h-[48px] px-4 py-2.5 rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-emerald-700/30 ring-2 ring-white transition-all active:scale-95 flex items-center gap-2"
    >
      <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
        <Mic className="w-4 h-4" />
      </span>
      <span>{dict.voiceFabLabel}</span>
    </button>
  );
}
