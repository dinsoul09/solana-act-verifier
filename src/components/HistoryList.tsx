'use client';

import React from 'react';
import { ExternalLink, Clock, FileText, CheckCircle2, Copy, Building2, User, Hash } from 'lucide-react';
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
      <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
          <FileText className="w-8 h-8 text-slate-300 stroke-1" />
        </div>
        <p className="text-sm font-semibold text-slate-500">Нет зафиксированных актов</p>
        <p className="text-xs text-slate-400 mt-1">
          Зафиксируйте первый акт во вкладке «Зафиксировать акт»
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 md:px-8 py-5 border-b border-slate-100 flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-500" />
          Реестр зафиксированных актов
          <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-600">
            {acts.length}
          </span>
        </h3>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Devnet Active
        </span>
      </div>

      {/* Acts grid */}
      <div className="p-6 md:p-8 grid grid-cols-1 gap-4">
        {acts.map((act, index) => (
          <div
            key={index}
            className="group relative bg-slate-50 hover:bg-indigo-50/50 border border-slate-100 hover:border-indigo-200 rounded-2xl p-5 transition-all duration-200"
          >
            <div className="flex flex-col md:flex-row gap-4">
              {/* Left: Icon + info */}
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 group-hover:border-indigo-200 flex items-center justify-center flex-shrink-0 shadow-sm transition-colors">
                  <FileText className="w-5 h-5 text-indigo-500" />
                </div>

                <div className="space-y-2 min-w-0 flex-1">
                  {/* Act number + project */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 text-sm">{act.actNumber}</span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs font-medium text-slate-600 truncate max-w-xs">
                      {act.projectName}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-50 text-indigo-600">
                      {formatFileSize(act.fileSize)}
                    </span>
                  </div>

                  {/* Meta row */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      {act.docName}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3 text-slate-400" />
                      {act.contractor}
                    </span>
                  </div>

                  {/* Hash */}
                  <div className="flex items-center gap-1.5">
                    <Hash className="w-3 h-3 text-slate-300 flex-shrink-0" />
                    <span className="font-mono text-[10px] text-slate-400 truncate">
                      {act.docHash}
                    </span>
                    <button
                      onClick={() => copyToClipboard(act.docHash)}
                      title="Скопировать хэш"
                      className="flex-shrink-0 text-slate-300 hover:text-indigo-500 transition-colors p-0.5"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Date + link */}
              <div className="flex md:flex-col items-center md:items-end justify-between md:justify-start gap-2 flex-shrink-0">
                <span className="text-xs text-slate-400">
                  {new Date(act.timestamp).toLocaleString('ru-RU', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <a
                  href={'https://explorer.solana.com/tx/' + act.signature + '?cluster=devnet'}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-white hover:bg-indigo-50 border border-indigo-100 hover:border-indigo-300 px-3 py-1.5 rounded-xl transition-all"
                >
                  Explorer
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
