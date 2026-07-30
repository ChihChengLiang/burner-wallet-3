import { QRCodeSVG } from 'qrcode.react';
import { useAccount } from 'wagmi';

export function ReceiveQR() {
  const { address } = useAccount();
  if (!address) return null;

  return (
    <div>
      <QRCodeSVG value={address} size={160} />
      <div>{address}</div>
    </div>
  );
}
