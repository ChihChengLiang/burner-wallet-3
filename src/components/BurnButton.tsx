import { useConnect, useDisconnect } from 'wagmi';
import { burnAccount } from '../wallet/account';

export function BurnButton() {
  const { disconnect } = useDisconnect();
  const { connect, connectors } = useConnect();

  function handleBurn() {
    disconnect();
    burnAccount();
    const connector = connectors.find((c) => c.id === 'burnerWallet');
    if (connector) connect({ connector });
  }

  return (
    <button type="button" onClick={handleBurn}>
      Burn wallet
    </button>
  );
}
