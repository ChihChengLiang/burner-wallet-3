import { formatEther } from 'viem';
import { useAccount, useBalance } from 'wagmi';

export function Balance() {
  const { address } = useAccount();
  const { data, isLoading } = useBalance({
    address,
    query: { refetchInterval: 3000 },
  });

  return (
    <div>
      <div>Address: {address}</div>
      <div>
        Balance:{' '}
        {isLoading
          ? '...'
          : `${formatEther(data?.value ?? 0n)} ${data?.symbol}`}
      </div>
    </div>
  );
}
