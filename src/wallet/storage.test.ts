import { beforeEach, describe, expect, it } from 'vitest';
import {
  appendTxHistory,
  clearStoredPrivateKey,
  clearTxHistory,
  loadStoredPrivateKey,
  loadTxHistory,
  storePrivateKey,
} from './storage';

beforeEach(() => {
  localStorage.clear();
});

describe('private key storage', () => {
  it('returns null when nothing is stored', () => {
    expect(loadStoredPrivateKey()).toBeNull();
  });

  it('round-trips a stored private key', () => {
    storePrivateKey('0xabc');
    expect(loadStoredPrivateKey()).toBe('0xabc');
  });

  it('clears the stored private key', () => {
    storePrivateKey('0xabc');
    clearStoredPrivateKey();
    expect(loadStoredPrivateKey()).toBeNull();
  });
});

describe('tx history storage', () => {
  it('starts empty', () => {
    expect(loadTxHistory()).toEqual([]);
  });

  it('prepends new transactions', () => {
    appendTxHistory({ hash: '0x1', to: '0xa', value: '1', timestamp: 1 });
    appendTxHistory({ hash: '0x2', to: '0xb', value: '2', timestamp: 2 });
    expect(loadTxHistory().map((tx) => tx.hash)).toEqual(['0x2', '0x1']);
  });

  it('clears history', () => {
    appendTxHistory({ hash: '0x1', to: '0xa', value: '1', timestamp: 1 });
    clearTxHistory();
    expect(loadTxHistory()).toEqual([]);
  });
});
