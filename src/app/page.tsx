"use client";

import React, { useState, useEffect } from "react";
import { CreateAct } from "@/components/CreateAct";
import { VerifyAct } from "@/components/VerifyAct";
import { HistoryList } from "@/components/HistoryList";
import { ActMetadata } from "@/utils/solana";
import { Shield, FilePlus, CheckCheck, HardHat, Zap, Lock } from "lucide-react";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("create");
  const [acts, setActs] = useState<(ActMetadata & { signature: string })[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("solana_notary_acts");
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
      localStorage.setItem("solana_notary_acts", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/30">
              <HardHat className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-slate-900 text-base leading-none">
                  BuildTrust
                </h1>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md border border-indigo-100">
                  Solana DePIN
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-none mt-0.5 hidden sm:block">
                Нотариат строительных актов в блокчейне
              </p>
            </div>
          </div>

          {/* Tab navigation */}
          <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab("create")}
              className={
                "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 " +
                (activeTab === "create"
                  ? "bg-white text-indigo-700 shadow-sm shadow-slate-200"
                  : "text-slate-500 hover:text-slate-800")
              }
            >
              <FilePlus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Зафиксировать</span>
              <span className="sm:hidden">Создать</span>
            </button>
            <button
              onClick={() => setActiveTab("verify")}
              className={
                "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 " +
                (activeTab === "verify"
                  ? "bg-white text-indigo-700 shadow-sm shadow-slate-200"
                  : "text-slate-500 hover:text-slate-800")
              }
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Проверить</span>
              <span className="sm:hidden">Проверка</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-2">
        <div className="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 rounded-3xl p-7 sm:p-10 text-white shadow-2xl overflow-hidden">
          {/* Decorative blobs */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4 pointer-events-none" />

          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
              <Shield className="w-3.5 h-3.5" />
              100% Защита от фальсификации актов и смет
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Криптографическое доказательство<br className="hidden sm:block" />
              выполнения строительных работ
            </h2>

            <p className="text-slate-300 text-sm leading-relaxed max-w-xl">
              Файлы остаются конфиденциальными у вас, а SHA-256 хэш записывается
              в Solana с точной меткой времени и цифровой подписью подрядчика.
            </p>

            {/* Stats badges */}
            <div className="flex flex-wrap gap-3 pt-1">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs font-medium text-white/80">
                <Zap className="w-3.5 h-3.5 text-yellow-400" />
                Фиксация за ~1 секунду
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs font-medium text-white/80">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                Неизменяемый реестр
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs font-medium text-white/80">
                <Shield className="w-3.5 h-3.5 text-indigo-400" />
                Solana Devnet
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        {activeTab === "create" ? (
          <CreateAct onActCreated={handleActCreated} />
        ) : (
          <VerifyAct knownActs={acts} />
        )}

        <HistoryList acts={acts} />
      </div>
    </main>
  );
}
