'use client';

import React, { useId } from 'react';
import { Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { compressLogoFile } from '@/lib/image';

export function LogoUploader() {
  const { profile, updateProfile, dict, showToast } = useApp();
  const inputId = useId();

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const compressed = await compressLogoFile(file, 240);
      updateProfile({ logoBase64: compressed });
      showToast(dict.toastLogoSaved, 'success');
    } catch {
      showToast(dict.toastLogoError, 'error');
    }
  }

  function handleRemove() {
    updateProfile({ logoBase64: '' });
    showToast(dict.toastLogoRemoved, 'info');
  }

  return (
    <div className="p-3.5 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
          {profile.logoBase64 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.logoBase64}
              alt={dict.logoTitle}
              className="w-full h-full object-contain p-1"
            />
          ) : (
            <ImageIcon className="w-6 h-6 text-slate-300" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-slate-800">{dict.logoTitle}</p>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{dict.logoHint}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
        <label
          htmlFor={inputId}
          className="cursor-pointer min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm inline-flex items-center gap-1.5"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{dict.btnUploadLogo}</span>
        </label>
        <input
          id={inputId}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        {profile.logoBase64 && (
          <button
            type="button"
            onClick={handleRemove}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition-all inline-flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{dict.btnRemoveLogo}</span>
          </button>
        )}
      </div>
    </div>
  );
}
