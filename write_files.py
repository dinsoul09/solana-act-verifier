import os

create_act = """'use client';

import React, { useState } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Transaction } from '@solana/web3.js';
import { FileUp, CheckCircle, AlertTriangle, ExternalLink, Loader2, Hash, Building2, User, FileText } from 'lucide-react';
import { calculateFileHash, formatFileSize } from '@/utils/hasher';
import { createActNotarizeInstruction, ActMetadata } from '@/utils/solana';

interface CreateActProps {
  onActCreated: (record: ActMetadata & { signature: string }) => void;
}

export const CreateAct: React.FC<CreateActProps> = ({ onActCreated }) => {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();

  const [file, setFile] = useState<File | null>(null);
  const [fileHash, setFileHash] = useState<string>('');
  const [actNumber, setActNumber] = useState<string>('АКТ-2026/08-14');
  const [projectName, setProjectName] = useState<string>('ЖК Премьер Плаза, Секция 3');
  const [contractor, setContractor] = useState<string>('ТОО СтройМонтаж Сервис');
  
  const [loadingHash, setLoadingHash] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [txSignature, setTxSignature] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setError(null);
    setTxSignature(null);

    try {
      setLoadingHash(true);
      const hash = await calculateFileHash(selectedFile);
      setFileHash(hash);
    } catch (err: any) {
      setError('Ошибка при расчете SHA-256 хэша: ' + err.message);
    } finally {
      setLoadingHash(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicKey) {
      setError('Пожалуйста, подключите кошелек Solana (Phantom или Solflare).');
      return;
    }
    if (!file || !fileHash) {
      setError('Загрузите файл строительного акта.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const metadata: ActMetadata = {
        docHash: fileHash,
        docName: file.name,
        actNumber: actNumber || 'Б/Н',
        projectName: projectName || 'Строительный объект',
        contractor: contractor || 'Подрядная организация',
        timestamp: Date.now(),
        fileSize: file.size,
      };

      const instruction = createActNotarizeInstruction(publicKey, metadata);
      const transaction = new Transaction().add(instruction);

      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;

      const signature = await sendTransaction(transaction, connection);
      
      await connection.confirmTransaction({
        blockhash,
        lastValidBlockHeight,
        signature,
      }, 'confirmed');

      setTxSignature(signature);
      onActCreated({ ...metadata, signature });
    } catch (err: any) {
      console.error(err);
      setError('Ошибка при отправке в Solana: ' + (err?.message || 'Пользователь отменил транзакцию'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-6 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-600" />
            Фиксация акта в блокчейне Solana
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Создание цифрового отпечатка строительного акта и запись в неизменяемый реестр
          </p>
        </div>
        <div className="self-end md:self-auto">
          <WalletMultiButton className="!bg-indigo-600 hover:!bg-indigo-700 !rounded-xl !h-11" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 transition-colors rounded-2xl p-6 bg-slate-50/50 text-center relative">
          <input
            type="file"
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
              {loadingHash ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <FileUp className="w-6 h-6" />
              )}
            </div>
            {file ? (
              <div className="text-sm">
                <span className="font-semibold text-slate-800">{file.name}</span>
                <span className="text-slate-500 ml-2">({formatFileSize(file.size)})</span>
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Перетащите PDF акта, смету или фотоотчет
                </p>
                <p className="text-xs text-slate-400 mt-1">PDF, PNG, JPG до 50MB</p>
              </div>
            )}
          </div>
        </div>

        {fileHash && (
          <div className="p-4 rounded-xl bg-slate-900 text-slate-200 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-indigo-400">
                <Hash className="w-3.5 h-3.5" /> SHA-256 Digital Fingerprint
              </span>
              <span>256-bit crypto hash</span>
            </div>
            <div className="font-mono text-xs text-emerald-400 break-all bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 select-all">
              {fileHash}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-slate-400" /> Номер / Шифр акта
            </label>
            <input
              type="text"
              value={actNumber}
              onChange={(e) => setActNumber(e.target.value)}
              placeholder="АКТ-2026/08-14"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-slate-400" /> Строительный объект
            </label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="ЖК Премьер Плаза, Секция 3"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" /> Подрядчик / Ответственное лицо
            </label>
            <input
              type="text"
              value={contractor}
              onChange={(e) => setContractor(e.target.value)}
              placeholder="ТОО СтройМонтаж Сервис"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm"
            />
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {txSignature && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm space-y-2">
            <div className="flex items-center gap-2 font-semibold text-emerald-900">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              Акт успешно зафиксирован в Solana Devnet!
            </div>
            <p className="text-xs text-emerald-700">
              Цифровой отпечаток документа навечно сохранен в блокчейне.
            </p>
            <a
              href={'https://explorer.solana.com/tx/' + txSignature + '?cluster=devnet'}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900 underline mt-1"
            >
              Смотреть транзакцию в Solana Explorer <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || !file || !fileHash || !publicKey}
          className="w-full py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Подписание и отправка транзакции в Solana...
            </>
          ) : !publicKey ? (
            'Подключите кошелек для фиксации'
          ) : (
            'Зафиксировать акт в Solana'
          )}
        </button>
      </form>
    </div>
  );
};
"""

with open('src/components/CreateAct.tsx', 'w') as f:
    f.write(create_act)
