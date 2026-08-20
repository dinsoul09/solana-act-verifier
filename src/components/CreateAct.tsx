"use client";

import React, { useState, useEffect } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Transaction, LAMPORTS_PER_SOL } from "@solana/web3.js";
import {
  FileUp,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  Loader2,
  Hash,
  Building2,
  User,
  FileText,
  Wallet,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { calculateFileHash, formatFileSize } from "@/utils/hasher";
import { createActNotarizeInstruction, ActMetadata } from "@/utils/solana";

interface CreateActProps {
  onActCreated: (record: ActMetadata & { signature: string }) => void;
}

export const CreateAct: React.FC<CreateActProps> = ({ onActCreated }) => {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();

  const [file, setFile] = useState<File | null>(null);
  const [fileHash, setFileHash] = useState<string>("");
  const [actNumber, setActNumber] = useState<string>("АКТ-2026/08-14");
  const [projectName, setProjectName] = useState<string>("ЖК Премьер Плаза, Секция 3");
  const [contractor, setContractor] = useState<string>("ТОО СтройМонтаж Сервис");
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [balance, setBalance] = useState<number | null>(null);
  const [loadingHash, setLoadingHash] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [txSignature, setTxSignature] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!publicKey) {
      setBalance(null);
      return;
    }
    const updateBalance = async () => {
      try {
        const bal = await connection.getBalance(publicKey, "confirmed");
        setBalance(bal / LAMPORTS_PER_SOL);
      } catch (err) {
        console.error(err);
      }
    };
    updateBalance();
    const id = setInterval(updateBalance, 4000);
    return () => clearInterval(id);
  }, [publicKey, connection]);

  const processFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
    setTxSignature(null);
    try {
      setLoadingHash(true);
      const hash = await calculateFileHash(selectedFile);
      setFileHash(hash);
    } catch (err: any) {
      setError("Ошибка при расчете SHA-256 хэша: " + err.message);
    } finally {
      setLoadingHash(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    await processFile(e.target.files[0]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) await processFile(dropped);
  };

  const executeNotarization = async () => {
    if (!file || !fileHash) {
      setError("Загрузите файл строительного акта.");
      return;
    }
    if (!publicKey) {
      setError("Подключите кошелёк Solana для фиксации акта.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const metadata: ActMetadata = {
        docHash: fileHash,
        docName: file.name,
        actNumber: actNumber || "Б/Н",
        projectName: projectName || "Строительный объект",
        contractor: contractor || "Подрядная организация",
        timestamp: Date.now(),
        fileSize: file.size,
      };

      const instruction = createActNotarizeInstruction(publicKey, metadata);
      const transaction = new Transaction().add(instruction);

      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash("confirmed");
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;

      const signature = await sendTransaction(transaction, connection);

      await connection.confirmTransaction(
        { blockhash, lastValidBlockHeight, signature },
        "confirmed"
      );

      setTxSignature(signature);
      onActCreated({ ...metadata, signature });
    } catch (err: any) {
      console.error(err);
      const msg = err?.message || "";
      if (msg.includes("User rejected")) {
        setError("Транзакция отменена в кошельке.");
      } else {
        setError("Ошибка при отправке транзакции. Проверьте баланс SOL на вашем кошельке (нужно ~0.001 SOL).");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = !submitting && !!file && !!fileHash && !!publicKey;

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 md:px-8 py-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 opacity-90" />
            Фиксация акта в блокчейне Solana
          </h2>
          <p className="text-indigo-200 text-xs mt-0.5">
            SHA-256 хэш документа записывается в неизменяемый реестр
          </p>
        </div>
        <div className="flex-shrink-0">
          <WalletMultiButton />
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-6">
        {/* Wallet status bar */}
        {publicKey && balance !== null && (
          <div className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50 border border-indigo-100 rounded-xl text-sm">
            <Wallet className="w-4 h-4 text-indigo-500 flex-shrink-0" />
            <span className="text-indigo-700 font-medium truncate">
              {publicKey.toBase58().slice(0, 8)}...{publicKey.toBase58().slice(-6)}
            </span>
            <span className="ml-auto text-indigo-600 font-semibold whitespace-nowrap">
              {balance.toFixed(4)} SOL
            </span>
          </div>
        )}

        {/* File upload zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 cursor-pointer group
            ${isDragging
              ? "border-indigo-400 bg-indigo-50 scale-[1.01]"
              : file
              ? "border-emerald-300 bg-emerald-50/50"
              : "border-slate-200 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/30"
            }`}
        >
          <input
            type="file"
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center justify-center space-y-3 pointer-events-none">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-200
              ${file
                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"
                : "bg-white text-indigo-500 shadow-md group-hover:shadow-indigo-200 group-hover:text-indigo-600"
              }`}
            >
              {loadingHash ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : file ? (
                <CheckCircle className="w-6 h-6" />
              ) : (
                <FileUp className="w-6 h-6" />
              )}
            </div>
            {file ? (
              <div className="space-y-1">
                <p className="font-semibold text-slate-800 text-sm">{file.name}</p>
                <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                {fileHash && (
                  <p className="text-xs text-emerald-600 font-medium">✓ SHA-256 вычислен</p>
                )}
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-700">
                  Перетащите файл или нажмите для выбора
                </p>
                <p className="text-xs text-slate-400">PDF, PNG, JPG, DOC — до 50 МБ</p>
              </div>
            )}
          </div>
        </div>

        {/* SHA-256 hash display */}
        {fileHash && (
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-mono uppercase tracking-wider">
              <Hash className="w-3.5 h-3.5" />
              SHA-256 Digital Fingerprint
            </div>
            <div className="font-mono text-xs text-emerald-400 break-all bg-black/40 p-3 rounded-xl border border-slate-700 select-all leading-relaxed">
              {fileHash}
            </div>
          </div>
        )}

        {/* Form fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              Номер / Шифр акта
            </label>
            <input
              type="text"
              value={actNumber}
              onChange={(e) => setActNumber(e.target.value)}
              placeholder="АКТ-2026/08-14"
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all placeholder:text-slate-300"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              Строительный объект
            </label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="ЖК Премьер Плаза, Секция 3"
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all placeholder:text-slate-300"
            />
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-indigo-400" />
              Подрядчик / Ответственное лицо
            </label>
            <input
              type="text"
              value={contractor}
              onChange={(e) => setContractor(e.target.value)}
              placeholder="ТОО СтройМонтаж Сервис"
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all placeholder:text-slate-300"
            />
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-500" />
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-amber-900">{error}</p>
              <p className="text-xs text-amber-700">
                Убедитесь, что кошелёк подключен и на балансе есть SOL для оплаты комиссии сети.
              </p>
            </div>
          </div>
        )}

        {/* Success state */}
        {txSignature && (
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-emerald-950 text-sm">Акт успешно зафиксирован!</h3>
                <p className="text-xs text-emerald-700">
                  Цифровой отпечаток документа сохранён в сети Solana
                </p>
              </div>
            </div>
            <a
              href={"https://explorer.solana.com/tx/" + txSignature + "?cluster=devnet"}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900 bg-white border border-indigo-100 hover:border-indigo-300 px-3 py-1.5 rounded-lg transition-all"
            >
              Смотреть транзакцию в Solana Explorer
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* Submit button */}
        <button
          type="button"
          onClick={executeNotarization}
          disabled={!canSubmit}
          className={`w-full py-4 px-6 rounded-2xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2
            ${canSubmit
              ? "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
              : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }`}
        >
          {submitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Фиксация в Solana...
            </>
          ) : !publicKey ? (
            <>
              <Wallet className="w-5 h-5" />
              Подключите кошелёк для фиксации
            </>
          ) : !file ? (
            <>
              <FileUp className="w-5 h-5" />
              Загрузите файл акта
            </>
          ) : (
            <>
              Зафиксировать акт в Solana On-Chain
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
