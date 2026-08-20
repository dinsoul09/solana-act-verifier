import os

verify_act = """'use client';

import React, { useState } from 'react';
import { useConnection } from '@solana/wallet-adapter-react';
import { 
  FileCheck, 
  ShieldCheck, 
  ShieldAlert, 
  Loader2, 
  Search, 
  ExternalLink, 
  Hash, 
  Calendar, 
  User, 
  Building,
  Key
} from 'lucide-react';
import { calculateFileHash, formatFileSize } from '@/utils/hasher';
import { verifyActOnChain, VerificationResult, ActMetadata } from '@/utils/solana';

interface VerifyActProps {
  knownActs: (ActMetadata & { signature: string })[];
}

export const VerifyAct: React.FC<VerifyActProps> = ({ knownActs }) => {
  const { connection } = useConnection();

  const [file, setFile] = useState<File | null>(null);
  const [fileHash, setFileHash] = useState<string>('');
  const [txSignature, setTxSignature] = useState<string>('');
  
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const handleFileDrop = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setResult(null);
    setHasSearched(false);

    try {
      const hash = await calculateFileHash(selectedFile);
      setFileHash(hash);

      // Auto check against known acts list
      const matched = knownActs.find(
        (a) => a.docHash.toLowerCase() === hash.toLowerCase()
      );

      if (matched) {
        setTxSignature(matched.signature);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileHash) return;

    setLoading(true);
    setHasSearched(true);
    setResult(null);

    try {
      // If signature is provided, verify on-chain via Solana RPC
      if (txSignature.trim()) {
        const res = await verifyActOnChain(connection, fileHash, txSignature.trim());
        setResult(res);
      } else {
        // Look up in known acts
        const matched = knownActs.find(
          (a) => a.docHash.toLowerCase() === fileHash.toLowerCase()
        );

        if (matched) {
          const res = await verifyActOnChain(connection, fileHash, matched.signature);
          setResult(res);
        } else {
          setResult({
            isVerified: false,
            error: 'Цифровой отпечаток данного документа не найден в реестре или документ был изменен.',
          });
        }
      }
    } catch (err: any) {
      setResult({
        isVerified: false,
        error: err.message || 'Ошибка соединения с Solana RPC',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 md:p-8">
      <div className="mb-6 pb-6 border-b border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Search className="w-6 h-6 text-indigo-600" />
          Мгновенная проверка подлинности акта
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Загрузите документ для криптографической сверки хэша с записью в Solana
        </p>
      </div>

      <form onSubmit={handleVerify} className="space-y-6">
        {/* Drop zone */}
        <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 transition-colors rounded-2xl p-6 bg-slate-50/50 text-center relative">
          <input
            type="file"
            onChange={handleFileDrop}
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
              <FileCheck className="w-6 h-6" />
            </div>
            {file ? (
              <div className="text-sm">
                <span className="font-semibold text-slate-800">{file.name}</span>
                <span className="text-slate-500 ml-2">({formatFileSize(file.size)})</span>
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Перетащите проверяемый файл акта сюда
                </p>
                <p className="text-xs text-slate-400 mt-1">Вычисляется хэш и сверяется с блокчейном</p>
              </div>
            )}
          </div>
        </div>

        {/* Calculated hash display */}
        {fileHash && (
          <div className="p-4 rounded-xl bg-slate-900 text-slate-200 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-indigo-400">
                <Hash className="w-3.5 h-3.5" /> SHA-256 Отпечаток проверяемого файла
              </span>
            </div>
            <div className="font-mono text-xs text-indigo-300 break-all bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 select-all">
              {fileHash}
            </div>
          </div>
        )}

        {/* Optional Solana Tx Signature input */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
            <Key className="w-3.5 h-3.5 text-slate-400" /> Подпись транзакции в Solana (опционально)
          </label>
          <input
            type="text"
            value={txSignature}
            onChange={(e) => setTxSignature(e.target.value)}
            placeholder="Вставьте Transaction Signature (Tx Hash), если знаете..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm font-mono text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !fileHash}
          className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Запрос в Solana Devnet...
            </>
          ) : (
            'Сверить с реестром Solana'
          )}
        </button>
      </form>

      {/* Verification Results View */}
      {hasSearched && result && (
        <div className="mt-8 pt-6 border-t border-slate-100">
          {result.isVerified ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-emerald-950">
                    Документ подлинный и неизменен!
                  </h3>
                  <p className="text-xs text-emerald-700">
                    Цифровой хэш файла совпадает с записью в реестре Solana на 100%.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-sm">
                <div className="bg-white/80 p-3 rounded-xl border border-emerald-100 space-y-1">
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Building className="w-3.5 h-3.5" /> Объект и Акт
                  </span>
                  <div className="font-semibold text-slate-800">
                    {result.metadata?.projectName || 'Не указан'}
                  </div>
                  <div className="text-xs text-slate-600">
                    Акт №: {result.metadata?.actNumber || 'Б/Н'}
                  </div>
                </div>

                <div className="bg-white/80 p-3 rounded-xl border border-emerald-100 space-y-1">
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> Подрядчик
                  </span>
                  <div className="font-semibold text-slate-800">
                    {result.metadata?.contractor || 'Не указан'}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    Кошелек: {result.sender}
                  </div>
                </div>

                <div className="bg-white/80 p-3 rounded-xl border border-emerald-100 space-y-1 md:col-span-2">
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Дата фиксации в Solana
                  </span>
                  <div className="font-semibold text-slate-800">
                    {result.timestamp ? new Date(result.timestamp).toLocaleString('ru-RU') : 'Неизвестно'}
                  </div>
                </div>
              </div>

              {result.signature && (
                <div className="pt-2">
                  <a
                    href={'https://explorer.solana.com/tx/' + result.signature + '?cluster=devnet'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline"
                  >
                    Открыть транзакцию-доказательство в Solana Explorer <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-500 text-white flex items-center justify-center flex-shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-rose-950">
                  Подлинность НЕ подтверждена
                </h3>
                <p className="text-sm text-rose-700">
                  {result.error || 'Файл не найден в блокчейне Solana или его содержимое было изменено.'}
                </p>
                <p className="text-xs text-rose-600/80 pt-1">
                  Даже изменение одного символа, пробела или пикселя в фото/PDF полностью меняет хэш документа.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
"""

with open('src/components/VerifyAct.tsx', 'w') as f:
    f.write(verify_act)
