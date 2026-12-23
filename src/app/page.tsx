'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { InvoiceBuilder } from '@/components/InvoiceBuilder';
import { KhataView } from '@/components/KhataView';
import { Navbar } from '@/components/Navbar';
import { OnboardingModal } from '@/components/OnboardingModal';
import { SettingsView } from '@/components/SettingsView';
import { ToastContainer } from '@/components/ToastContainer';

export default function HomePage() {
  const { activeTab } = useApp();

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-24 md:pb-8">
        {activeTab === 'invoice' && <InvoiceBuilder />}
        {activeTab === 'khata' && <KhataView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>
      <OnboardingModal />
      <ToastContainer />
    </>
  );
}
