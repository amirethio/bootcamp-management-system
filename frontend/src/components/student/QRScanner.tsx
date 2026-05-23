import { useState, useEffect } from "react";
import { Html5QrcodeScanner, Html5QrcodeScanType } from "html5-qrcode";
import { useMutation } from "@tanstack/react-query";
import { attendanceQRService } from "@/api/services/attendanceQR.service";
import { QrCode, CheckCircle, XCircle, Loader2, Camera } from "lucide-react";

export const QRScanner = () => {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const scanMutation = useMutation({
    mutationFn: (qrToken: string) => attendanceQRService.scanQR(qrToken),
    onSuccess: (data) => {
      setSuccess(
        `Attendance marked as ${data.attendance.status} for ${data.attendance.session.title}`,
      );
      setError(null);
      setIsScanning(false);
      // Auto-clear success message after 5 seconds
      setTimeout(() => setSuccess(null), 5000);
    },
    onError: (err: any) => {
      const message =
        err?.response?.data?.message || "Failed to mark attendance";
      setError(message);
      setSuccess(null);
    },
  });

  useEffect(() => {
    if (isScanning) {
      const scanner = new Html5QrcodeScanner(
        "qr-reader",
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          rememberLastUsedCamera: true,
          supportedScanTypes: [
            // Html5QrcodeScanType.SCAN_TYPE_FILE,
            Html5QrcodeScanType.SCAN_TYPE_CAMERA,
          ],
        },
        false,
      );

      scanner.render(
        (decodedText) => {
          scanner.clear();
          setIsScanning(false);
          // Automatically submit the scanned QR code
          scanMutation.mutate(decodedText);
        },
        (_errorMessage) => {
          // Ignore scanning errors (they happen continuously while scanning)
        },
      );

      return () => {
        scanner.clear().catch(() => {
          // Ignore cleanup errors
        });
      };
    }
  }, [isScanning]);

  const handleStartScan = () => {
    setError(null);
    setSuccess(null);
    setIsScanning(true);
  };

  const handleStopScan = () => {
    setIsScanning(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-800 rounded-full mb-4">
          <QrCode className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">QR Code Scanner</h1>
        <p className="text-gray-600 mt-2">
          Scan the QR code displayed by your instructor to mark attendance
        </p>
      </div>

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-green-800">{success}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800">{error}</p>
          </div>
        </div>
      )}

      {!isScanning && !scanMutation.isPending && (
        <div className="text-center">
          <button
            onClick={handleStartScan}
            className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4"
          >
            <Camera className="w-5 h-5" />
            Start Scanning
          </button>
        </div>
      )}

      {isScanning && (
        <div className="space-y-4">
          <div
            id="qr-reader"
            className="rounded-lg overflow-hidden border-2 border-gray-300"
          ></div>
          <div className="text-center">
            <button
              onClick={handleStopScan}
              className="btn-secondary inline-flex items-center gap-2"
            >
              Stop Scanning
            </button>
          </div>
        </div>
      )}

      {scanMutation.isPending && (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-12 h-12 animate-spin text-gray-700 mb-4" />
          <p className="text-gray-600">Marking your attendance...</p>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-bold text-blue-900 mb-2">How to use:</h3>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Click "Start Scanning" to activate your camera</li>
          <li>Point your camera at the QR code displayed by your instructor</li>
          <li>The system will automatically detect and scan the code</li>
          <li>Your attendance will be marked instantly</li>
        </ol>
      </div>
    </div>
  );
};
