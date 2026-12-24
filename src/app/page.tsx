'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { InvoiceBuilder } from '@/components/InvoiceBuilder';
import { KhataView } from '@/components/KhataView';
import { Navbar } from '@/components/Navbar';
import { OnboardingModal } from '@/components/OnboardingModal';
import { SettingsView } from '@/components/SettingsView';
import { ToastContainer } from '@/components/ToastContainer';
import { VoiceFab } from '@/components/VoiceFab';
import { VoiceKhataModal } from '@/components/VoiceKhataModal';

export default function HomePage() {
  const { activeTab } = useApp();
  const [voiceOpen, setVoiceOpen] = useState(false);

  const showVoiceFab = activeTab === 'invoice' || activeTab === 'khata';

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-36 md:pb-24">
        {activeTab === 'invoice' && <InvoiceBuilder />}
        {activeTab === 'khata' && <KhataView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>
      {showVoiceFab && <VoiceFab onOpen={() => setVoiceOpen(true)} />}
      <VoiceKhataModal open={voiceOpen} onClose={() => setVoiceOpen(false)} />
      <OnboardingModal />
      <ToastContainer />
    </>
  );
}
