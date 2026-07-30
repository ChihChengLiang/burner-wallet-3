import type { PrivateKeyAccount } from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import {
  clearStoredPrivateKey,
  clearTxHistory,
  loadStoredPrivateKey,
  storePrivateKey,
} from './storage';

export function loadOrCreateAccount(): PrivateKeyAccount {
  const existingKey = loadStoredPrivateKey();
  if (existingKey) {
    return privateKeyToAccount(existingKey);
  }

  const newKey = generatePrivateKey();
  storePrivateKey(newKey);
  return privateKeyToAccount(newKey);
}

export function burnAccount(): PrivateKeyAccount {
  clearStoredPrivateKey();
  clearTxHistory();
  const newKey = generatePrivateKey();
  storePrivateKey(newKey);
  return privateKeyToAccount(newKey);
}
