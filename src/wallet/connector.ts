import {
  http,
  type EIP1193Parameters,
  type EIP1193RequestFn,
  type Hex,
  type PrivateKeyAccount,
  createWalletClient,
  numberToHex,
} from 'viem';
import { createConnector } from 'wagmi';
import { loadOrCreateAccount } from './account';
import { burnerChain, rpcUrl } from './chains';

type BurnerProvider = { request: EIP1193RequestFn };

function createBurnerProvider(account: PrivateKeyAccount): BurnerProvider {
  const walletClient = createWalletClient({
    account,
    chain: burnerChain,
    transport: http(rpcUrl),
  });

  // biome-ignore lint/suspicious/noExplicitAny: EIP1193RequestFn's generic return type can't be satisfied by a runtime dispatch table
  const request = async (args: EIP1193Parameters): Promise<any> => {
    const { method, params } = args;

    switch (method) {
      case 'eth_requestAccounts':
      case 'eth_accounts':
        return [account.address];

      case 'eth_chainId':
        return numberToHex(burnerChain.id);

      case 'eth_sendTransaction': {
        const [tx] = params as [Record<string, unknown>];
        return walletClient.sendTransaction({
          account,
          chain: burnerChain,
          to: tx.to as Hex,
          value: tx.value ? BigInt(tx.value as Hex) : undefined,
          data: tx.data as Hex | undefined,
        });
      }

      case 'personal_sign': {
        const [data] = params as [Hex, Hex];
        return walletClient.signMessage({ account, message: { raw: data } });
      }

      case 'eth_signTypedData_v4': {
        const [, typedData] = params as [Hex, string];
        return walletClient.signTypedData({
          account,
          ...JSON.parse(typedData),
        });
      }

      case 'wallet_switchEthereumChain': {
        const [{ chainId: targetChainId }] = params as [{ chainId: Hex }];
        if (Number.parseInt(targetChainId, 16) !== burnerChain.id) {
          throw new Error(
            `Burner Wallet only supports chain ${burnerChain.id}`,
          );
        }
        return null;
      }

      default:
        return walletClient.transport.request({
          method,
          params,
        } as EIP1193Parameters);
    }
  };

  return { request: request as EIP1193RequestFn };
}

export function burnerWalletConnector() {
  let account: PrivateKeyAccount | null = null;
  let provider: BurnerProvider | null = null;

  return createConnector((config) => ({
    id: 'burnerWallet',
    name: 'Burner Wallet',
    type: 'burnerWallet' as const,

    // withCapabilities (EIP-5792) isn't supported by this connector.
    async connect<withCapabilities extends boolean = false>() {
      account = loadOrCreateAccount();
      provider = createBurnerProvider(account);
      return {
        accounts: [account.address],
        chainId: burnerChain.id,
      } as unknown as {
        accounts: withCapabilities extends true
          ? readonly { address: Hex; capabilities: Record<string, unknown> }[]
          : readonly Hex[];
        chainId: number;
      };
    },

    async disconnect() {
      account = null;
      provider = null;
    },

    async getAccounts() {
      if (!account) account = loadOrCreateAccount();
      return [account.address];
    },

    async getChainId() {
      return burnerChain.id;
    },

    async getProvider() {
      if (!provider) {
        account = account ?? loadOrCreateAccount();
        provider = createBurnerProvider(account);
      }
      return provider;
    },

    async isAuthorized() {
      return true;
    },

    async switchChain({ chainId }) {
      if (chainId !== burnerChain.id) {
        throw new Error(`Burner Wallet only supports chain ${burnerChain.id}`);
      }
      return burnerChain;
    },

    onAccountsChanged(accounts) {
      config.emitter.emit('change', { accounts: accounts as Hex[] });
    },

    onChainChanged(chain) {
      config.emitter.emit('change', { chainId: Number(chain) });
    },

    onDisconnect() {
      config.emitter.emit('disconnect');
    },
  }));
}
