import { useSyncExternalStore } from 'react';
import { formatEther } from 'viem';
import { TX_HISTORY_CHANGED_EVENT, loadTxHistory } from '../wallet/storage';

function subscribe(callback: () => void) {
  window.addEventListener(TX_HISTORY_CHANGED_EVENT, callback);
  return () => window.removeEventListener(TX_HISTORY_CHANGED_EVENT, callback);
}

export function TxHistory() {
  const history = useSyncExternalStore(subscribe, loadTxHistory);

  if (history.length === 0) {
    return <div>No transactions yet.</div>;
  }

  return (
    <ul>
      {history.map((tx) => (
        <li key={tx.hash}>
          {formatEther(BigInt(tx.value))} ETH to {tx.to} —{' '}
          {new Date(tx.timestamp).toLocaleString()}
        </li>
      ))}
    </ul>
  );
}
