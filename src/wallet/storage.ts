import type { Hex } from 'viem';

const PRIVATE_KEY_STORAGE_KEY = 'burner-wallet:private-key';
const TX_HISTORY_STORAGE_KEY = 'burner-wallet:tx-history';

export function loadStoredPrivateKey(): Hex | null {
  const value = localStorage.getItem(PRIVATE_KEY_STORAGE_KEY);
  return value ? (value as Hex) : null;
}

export function storePrivateKey(privateKey: Hex): void {
  localStorage.setItem(PRIVATE_KEY_STORAGE_KEY, privateKey);
}

export function clearStoredPrivateKey(): void {
  localStorage.removeItem(PRIVATE_KEY_STORAGE_KEY);
}

export interface StoredTransaction {
  hash: Hex;
  to: Hex;
  value: string;
  timestamp: number;
}

// Cache the parsed snapshot and only re-parse when the raw string changes, so
// loadTxHistory() returns a stable reference across calls — required for
// useSyncExternalStore, which otherwise treats every fresh array as a change
// and loops forever.
let cachedRaw: string | null = null;
let cachedHistory: StoredTransaction[] = [];

export function loadTxHistory(): StoredTransaction[] {
  const raw = localStorage.getItem(TX_HISTORY_STORAGE_KEY);
  if (raw === cachedRaw) return cachedHistory;

  cachedRaw = raw;
  try {
    cachedHistory = raw ? (JSON.parse(raw) as StoredTransaction[]) : [];
  } catch {
    cachedHistory = [];
  }
  return cachedHistory;
}

export const TX_HISTORY_CHANGED_EVENT = 'burner-wallet:tx-history-changed';

export function appendTxHistory(tx: StoredTransaction): void {
  const history = [tx, ...loadTxHistory()];
  localStorage.setItem(TX_HISTORY_STORAGE_KEY, JSON.stringify(history));
  window.dispatchEvent(new Event(TX_HISTORY_CHANGED_EVENT));
}

export function clearTxHistory(): void {
  localStorage.removeItem(TX_HISTORY_STORAGE_KEY);
  window.dispatchEvent(new Event(TX_HISTORY_CHANGED_EVENT));
}
