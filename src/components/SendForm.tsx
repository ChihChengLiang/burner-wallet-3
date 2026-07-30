import { type FormEvent, useState } from 'react';
import { type Hex, isAddress, parseEther } from 'viem';
import { useSendTransaction } from 'wagmi';
import { appendTxHistory } from '../wallet/storage';

export function SendForm() {
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { sendTransactionAsync, isPending } = useSendTransaction();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (!isAddress(to)) {
      setError('Enter a valid address');
      return;
    }

    try {
      const value = parseEther(amount);
      const hash = await sendTransactionAsync({ to: to as Hex, value });
      appendTxHistory({
        hash,
        to: to as Hex,
        value: value.toString(),
        timestamp: Date.now(),
      });
      setTo('');
      setAmount('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transaction failed');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        placeholder="Recipient address"
        value={to}
        onChange={(e) => setTo(e.target.value)}
      />
      <input
        placeholder="Amount (ETH)"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <button type="submit" disabled={isPending}>
        {isPending ? 'Sending...' : 'Send'}
      </button>
      {error && <div role="alert">{error}</div>}
    </form>
  );
}
