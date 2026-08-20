import os

page_content = """'use client';

import React, { useState, useEffect } from 'react';
import { CreateAct } from '@/components/CreateAct';
import { VerifyAct } from '@/components/VerifyAct';
import { HistoryList } from '@/components/HistoryList';
import { ActMetadata } from '@/utils/solana';
import { Shield, FilePlus, CheckCheck, HardHat, ExternalLink } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'create' | 'verify'>('create');
  const [acts, setActs] = useState<(ActMetadata & { signature: string })[]>([]);

  // Load from local storage on start
  useEffect(() => {
    try {
      const saved = localStorage.getItem('solana_notary_acts');
      if (saved) {
        setActs(JSON.parse(saved));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleActCreated = (newAct: ActMetadata & { signature: string }) => {
    const updated = [newAct, ...acts];
    setActs(updated);
    try {
      localStorage.setItem('solana_notary_acts', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pb-16 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <HardHat className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight text-base sm:text-lg flex items-center gap-2">
                BuildTrust <span className="text-xs font-semibold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded border border-indigo-100">Solana DePIN</span>
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Верификация и фиксация строительных актов в блокчейне
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('create')}
              className={}
            >
              <FilePlus className="w-4 h-4" />
              Зафиксировать акт
            </button>
            <button
              onClick={() => setActiveTab('verify')}
              className={}
            >
              <CheckCheck className="w-4 h-4" />
              Проверить подлинность
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-medium">
              <Shield className="w-3.5 h-3.5" /> 100% Защита от фальсификации актов и смет
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Криптографическое доказательство выполнения строительных работ
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Файлы остаются конфиденциальными у вас, а их цифровой SHA-256 хэш записывается в Solana с точной меткой времени и цифровой подписью подрядчика.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-8">
        {activeTab === 'create' ? (
          <CreateAct onActCreated={handleActCreated} />
        ) : (
          <VerifyAct knownActs={acts} />
        )}

        {/* History Register */}
        <HistoryList acts={acts} />
      </div>
    </main>
  );
}
"""

layout_content = """import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppWalletProvider } from '@/context/WalletContextProvider';

const inter = Inter({ subsets: ['latin', 'cyrillic'] });

export const metadata: Metadata = {
  title: 'BuildTrust | Фиксация строительных актов в Solana',
  description: 'Криптографическая верификация и доказательство выполнения строительных работ в Solana',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className={inter.className}>
        <AppWalletProvider>{children}</AppWalletProvider>
      </body>
    </html>
  );
}
"""

with open('src/app/page.tsx', 'w') as f:
    f.write(page_content)

with open('src/app/layout.tsx', 'w') as f:
    f.write(layout_content)
