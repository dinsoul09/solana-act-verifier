import os

history_comp = """'use client';

import React from 'react';
import { ExternalLink, Clock, FileText, CheckCircle2, Copy } from 'lucide-react';
import { ActMetadata } from '@/utils/solana';
import { formatFileSize } from '@/utils/hasher';

interface HistoryListProps {
  acts: (ActMetadata & { signature: string })[];
}

export const HistoryList: React.FC<HistoryListProps> = ({ acts }) => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (acts.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-slate-400">
        <FileText className="w-12 h-12 mx-auto mb-3 text-slate-300 stroke-1" />
        <p className="text-sm font-medium">Пока нет зафиксированных актов в этой сессии</p>
        <p className="text-xs text-slate-400 mt-1">Зафиксируйте первый акт во вкладке «Зафиксировать акт»</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 md:p-8 space-y-4">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-600" />
          Реестр зафиксированных актов в Solana ({acts.length})
        </h3>
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" /> Devnet Active
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {acts.map((act, index) => (
          <div key={index} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-slate-900 text-sm">
                  {act.actNumber}
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs font-medium text-slate-600">
                  {act.projectName}
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                  {formatFileSize(act.fileSize)}
                </span>
              </div>

              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span>Файл: {act.docName}</span>
                <span>•</span>
                <span>Подрядчик: {act.contractor}</span>
              </div>

              <div className="font-mono text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
                <span className="truncate max-w-xs md:max-w-md">SHA: {act.docHash}</span>
                <button
                  onClick={() => copyToClipboard(act.docHash)}
                  title="Скопировать хэш"
                  className="text-slate-400 hover:text-slate-600"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
              <span className="text-xs text-slate-400">
                {new Date(act.timestamp).toLocaleString('ru-RU')}
              </span>
              <a
                href={'https://explorer.solana.com/tx/' + act.signature + '?cluster=devnet'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
              >
                Solscan / Explorer <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
"""

with open('src/components/HistoryList.tsx', 'w') as f:
    f.write(history_comp)
