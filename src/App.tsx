import { useEffect } from 'react';
import { useAccount, useConnect } from 'wagmi';
import { Balance } from './components/Balance';
import { BurnButton } from './components/BurnButton';
import { ReceiveQR } from './components/ReceiveQR';
import { SendForm } from './components/SendForm';
import { TxHistory } from './components/TxHistory';
import { WalletProvider } from './components/WalletProvider';

function Wallet() {
  const { isConnected } = useAccount();
  const { connect, connectors } = useConnect();

  useEffect(() => {
    if (isConnected) return;
    const connector = connectors.find((c) => c.id === 'burnerWallet');
    if (connector) connect({ connector });
  }, [isConnected, connect, connectors]);

  if (!isConnected) return <div>Loading wallet...</div>;

  return (
    <div>
      <h1>Burner Wallet</h1>
      <Balance />
      <SendForm />
      <ReceiveQR />
      <TxHistory />
      <BurnButton />
    </div>
  );
}

export function App() {
  return (
    <WalletProvider>
      <Wallet />
    </WalletProvider>
  );
}
