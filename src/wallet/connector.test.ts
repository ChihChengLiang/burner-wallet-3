import { beforeEach, describe, expect, it, vi } from 'vitest';
import { burnerChain } from './chains';
import { burnerWalletConnector } from './connector';

function createTestConnector() {
  const emit = vi.fn();
  const factory = burnerWalletConnector();
  const connector = factory({
    chains: [burnerChain],
    emitter: {
      emit,
      on: vi.fn(),
      off: vi.fn(),
      listenerCount: vi.fn(),
    } as never,
  } as never);
  return connector;
}

beforeEach(() => {
  localStorage.clear();
});

describe('burnerWalletConnector', () => {
  it('connects and returns the local account with the burner chain id', async () => {
    const connector = createTestConnector();
    const result = await connector.connect();
    expect(result.chainId).toBe(burnerChain.id);
    expect(result.accounts).toHaveLength(1);
  });

  it('getAccounts returns the same account without connecting first', async () => {
    const connector = createTestConnector();
    const [address] = await connector.getAccounts();
    const { accounts } = await connector.connect();
    expect(accounts[0]).toBe(address);
  });

  it('is always authorized (no unlock step)', async () => {
    const connector = createTestConnector();
    expect(await connector.isAuthorized()).toBe(true);
  });

  it('provider responds to eth_accounts and eth_chainId', async () => {
    const connector = createTestConnector();
    await connector.connect();
    const provider = await connector.getProvider();

    const accounts = await provider.request({ method: 'eth_accounts' });
    const chainId = await provider.request({ method: 'eth_chainId' });

    expect(accounts).toEqual(await connector.getAccounts());
    expect(Number.parseInt(chainId as string, 16)).toBe(burnerChain.id);
  });

  it('rejects switching to an unsupported chain', async () => {
    const connector = createTestConnector();
    await expect(
      connector.switchChain?.({ chainId: burnerChain.id + 1 }),
    ).rejects.toThrow();
  });
});
