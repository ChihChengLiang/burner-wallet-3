import { isAddress } from 'viem';
import { beforeEach, describe, expect, it } from 'vitest';
import { burnAccount, loadOrCreateAccount } from './account';
import {
  appendTxHistory,
  loadStoredPrivateKey,
  loadTxHistory,
} from './storage';

beforeEach(() => {
  localStorage.clear();
});

describe('loadOrCreateAccount', () => {
  it('generates and persists a new key on first use', () => {
    expect(loadStoredPrivateKey()).toBeNull();
    const account = loadOrCreateAccount();
    expect(isAddress(account.address)).toBe(true);
    expect(loadStoredPrivateKey()).not.toBeNull();
  });

  it('reuses the persisted key on subsequent calls', () => {
    const first = loadOrCreateAccount();
    const second = loadOrCreateAccount();
    expect(second.address).toBe(first.address);
  });
});

describe('burnAccount', () => {
  it('replaces the key and clears tx history', () => {
    const original = loadOrCreateAccount();
    appendTxHistory({ hash: '0x1', to: '0xa', value: '1', timestamp: 1 });

    const burned = burnAccount();

    expect(burned.address).not.toBe(original.address);
    expect(loadStoredPrivateKey()).not.toBeNull();
    expect(loadTxHistory()).toEqual([]);
  });
});
