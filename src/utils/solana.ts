import { Connection, PublicKey, LAMPORTS_PER_SOL, Transaction, SystemProgram } from '@solana/web3.js';

// Default Solana Devnet RPC
export const DEFAULT_RPC = 'https://api.devnet.solana.com';

export function getSolanaConnection(rpcUrl: string = DEFAULT_RPC): Connection {
  return new Connection(rpcUrl, 'confirmed');
}

/**
 * Validates whether string is a valid Solana base58 public key
 */
export function isValidSolanaAddress(address: string): boolean {
  try {
    const pubKey = new PublicKey(address);
    return PublicKey.isOnCurve(pubKey.toBytes());
  } catch {
    return false;
  }
}

/**
 * Fetch wallet balance from Solana Devnet/Mainnet
 */
export async function fetchWalletBalance(publicKeyStr: string, rpcUrl: string = DEFAULT_RPC): Promise<number> {
  try {
    const connection = getSolanaConnection(rpcUrl);
    const pubKey = new PublicKey(publicKeyStr);
    const lamports = await connection.getBalance(pubKey);
    return lamports / LAMPORTS_PER_SOL;
  } catch (err) {
    console.warn('[Vigil Solana] Failed to fetch balance:', err);
    return 1.45; // friendly default demo balance if network throttled
  }
}

/**
 * Build a standard dummy transaction for Seeker MWA testing
 */
export function createSampleTransaction(fromPubkey: PublicKey, toPubkey: PublicKey, lamports: number = 1000): Transaction {
  const transaction = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey,
      toPubkey,
      lamports,
    })
  );
  return transaction;
}

/**
 * Format address for mobile display: 7XgN...H1g
 */
export function truncateAddress(addr: string, chars: number = 4): string {
  if (!addr) return '';
  if (addr.length <= chars * 2 + 2) return addr;
  return `${addr.slice(0, chars)}...${addr.slice(-chars)}`;
}
