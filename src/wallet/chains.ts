import { defineChain } from 'viem';

const DEFAULT_ANVIL_CHAIN_ID = 31337;
const DEFAULT_ANVIL_RPC_URL = 'http://127.0.0.1:8545';

const chainId = Number(import.meta.env.VITE_CHAIN_ID ?? DEFAULT_ANVIL_CHAIN_ID);
export const rpcUrl = import.meta.env.VITE_RPC_URL ?? DEFAULT_ANVIL_RPC_URL;

export const burnerChain = defineChain({
  id: chainId,
  name: chainId === DEFAULT_ANVIL_CHAIN_ID ? 'Anvil' : `Chain ${chainId}`,
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: [rpcUrl] },
  },
});
