import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface QRCodeDisplayProps {
  qrCodeImage: string;
  expiresAt: string;
}

export const QRCodeDisplay = ({ qrCodeImage, expiresAt }: QRCodeDisplayProps) => {
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date().getTime();
      const expiry = new Date(expiresAt).getTime();
      const diff = expiry - now;

      if (diff <= 0) {
        setTimeRemaining('Expired');
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeRemaining(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  return (
    <div className="space-y-4">
      <div className="flex justify-center bg-white p-6 rounded-lg border-2 border-gray-200">
        <img
          src={qrCodeImage}
          alt="Attendance QR Code"
          className="w-64 h-64"
        />
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
              QR Code Active
            </p>
            <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
              {timeRemaining === 'Expired' ? (
                <span className="text-red-600 font-semibold">Expired</span>
              ) : (
                <>Expires in {timeRemaining}</>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
