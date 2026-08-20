import { 
  Connection, 
  PublicKey, 
  Transaction, 
  TransactionInstruction,
  clusterApiUrl 
} from '@solana/web3.js';

// Solana Memo Program V2 Address
export const MEMO_PROGRAM_ID = new PublicKey('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr');

export const SOLANA_NETWORK = 'devnet';
export const RPC_ENDPOINT = clusterApiUrl('devnet');

export interface ActMetadata {
  docHash: string;
  docName: string;
  actNumber: string;
  projectName: string;
  contractor: string;
  timestamp: number;
  fileSize: number;
}

export interface VerificationResult {
  isVerified: boolean;
  timestamp?: number;
  signature?: string;
  sender?: string;
  metadata?: ActMetadata;
  error?: string;
}

/**
 * Encodes act metadata into structured Solana Memo string
 */
export function encodeActMemo(metadata: ActMetadata): string {
  const payload = {
    app: 'SOLANA_ACT_NOTARY_V1',
    hash: metadata.docHash,
    num: metadata.actNumber,
    proj: metadata.projectName,
    name: metadata.docName,
    contr: metadata.contractor,
    ts: metadata.timestamp,
    size: metadata.fileSize,
  };
  return JSON.stringify(payload);
}

/**
 * Creates transaction instruction with the act hash and metadata
 */
export function createActNotarizeInstruction(
  payer: PublicKey,
  metadata: ActMetadata
): TransactionInstruction {
  const memoText = encodeActMemo(metadata);
  return new TransactionInstruction({
    keys: [{ pubkey: payer, isSigner: true, isWritable: false }],
    programId: MEMO_PROGRAM_ID,
    data: Buffer.from(memoText, 'utf-8'),
  });
}

/**
 * Searches transactions on Devnet or verifies a given hash
 */
export async function verifyActOnChain(
  connection: Connection,
  fileHash: string,
  targetSignature?: string
): Promise<VerificationResult> {
  try {
    if (targetSignature) {
      // Direct verification via transaction signature
      const tx = await connection.getParsedTransaction(targetSignature, {
        maxSupportedTransactionVersion: 0,
      });

      if (!tx) {
        return { isVerified: false, error: 'Транзакция не найдена в блокчейне Solana Devnet' };
      }

      const instructions = tx.transaction.message.instructions;
      for (const ix of instructions) {
        if (ix.programId.equals(MEMO_PROGRAM_ID) && 'parsed' in ix) {
          try {
            const memoStr = ix.parsed as string;
            const parsed = JSON.parse(memoStr);
            if (parsed.app === 'SOLANA_ACT_NOTARY_V1' && parsed.hash.toLowerCase() === fileHash.toLowerCase()) {
              return {
                isVerified: true,
                timestamp: (tx.blockTime || parsed.ts / 1000) * 1000,
                signature: targetSignature,
                sender: tx.transaction.message.accountKeys[0]?.pubkey.toBase58(),
                metadata: {
                  docHash: parsed.hash,
                  docName: parsed.name,
                  actNumber: parsed.num,
                  projectName: parsed.proj,
                  contractor: parsed.contr,
                  timestamp: parsed.ts,
                  fileSize: parsed.size,
                },
              };
            }
          } catch {
            // Not a JSON memo or not our schema
          }
        }
      }
      return { isVerified: false, error: 'Хэш файла не совпадает с данными в транзакции' };
    }

    return { 
      isVerified: false, 
      error: 'Для мгновенной проверки укажите подпись транзакции или проверьте по локальному реестру' 
    };
  } catch (err: any) {
    return { isVerified: false, error: err?.message || 'Ошибка верификации' };
  }
}

export async function requestDevnetAirdrop(connection: Connection, publicKey: PublicKey): Promise<string> {
  const signature = await connection.requestAirdrop(publicKey, 1000000000); // 1 SOL
  const latestBlockhash = await connection.getLatestBlockhash('confirmed');
  await connection.confirmTransaction({
    blockhash: latestBlockhash.blockhash,
    lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
    signature,
  }, 'confirmed');
  return signature;
}
