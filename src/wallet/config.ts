import { http, createConfig } from 'wagmi';
import { burnerChain, rpcUrl } from './chains';
import { burnerWalletConnector } from './connector';

export const wagmiConfig = createConfig({
  chains: [burnerChain],
  connectors: [burnerWalletConnector()],
  transports: {
    [burnerChain.id]: http(rpcUrl),
  },
});
