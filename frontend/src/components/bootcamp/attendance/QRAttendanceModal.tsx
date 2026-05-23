import { useState, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { attendanceQRService } from '@/api/services/attendanceQR.service';
import { QRCodeDisplay } from './QRCodeDisplay';
import { LiveAttendanceFeed } from './LiveAttendanceFeed';
import { AttendanceStats } from './AttendanceStats';
import { ManualAttendanceAdd } from './ManualAttendanceAdd';
import { X, Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface QRAttendanceModalProps {
  session: {
    _id: string;
    title: string;
    startTime: string;
    endTime: string;
    status: string;
  };
  bootcampId: string;
  qrData: {
    qrToken: string;
    qrCodeImage: string;
    expiresAt: string;
    isActive: boolean;
  };
  onClose: () => void;
}

export const QRAttendanceModal = ({ session, bootcampId, qrData, onClose }: QRAttendanceModalProps) => {
  const queryClient = useQueryClient();

  // Use backend session status instead of time-based logic
  const sessionStatus = useMemo(() => {
    if (session.status === 'In Progress') {
      return 'active';
    } else if (session.status === 'Completed' || session.status === 'Cancelled') {
      return 'ended';
    } else {
      return 'scheduled';
    }
  }, [session.status]);

  const [activeTab, setActiveTab] = useState<'qr' | 'manual'>(sessionStatus === 'ended' ? 'manual' : 'qr');

  // Get live attendance stats
  const { data: liveData } = useQuery({
    queryKey: ['live-attendance', session._id],
    queryFn: () => attendanceQRService.getLiveAttendance(session._id),
    refetchInterval: 5000,
  });

  // Finalize attendance mutation
  const finalizeMutation = useMutation({
    mutationFn: () => attendanceQRService.finalizeAttendance(session._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions', bootcampId] });
      queryClient.invalidateQueries({ queryKey: ['attendance', session._id] });
      queryClient.invalidateQueries({ queryKey: ['session-attendance', session._id] });
      queryClient.invalidateQueries({ queryKey: ['my-attendance', bootcampId] });
      queryClient.invalidateQueries({ queryKey: ['live-attendance', session._id] });
      toast.success('Session finalized successfully');
      onClose();
    },
    onError: (error: any) => {
      console.error('Finalize error details:', {
        error,
        response: error?.response,
        data: error?.response?.data,
        status: error?.response?.status,
        message: error?.message
      });
      const message = error?.response?.data?.message || error?.response?.data?.error || error?.message || 'Failed to finalize session';
      toast.error(message);
    },
  });

  // Deactivate QR mutation
  const deactivateMutation = useMutation({
    mutationFn: () => attendanceQRService.deactivateQR(session._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions', bootcampId] });
      toast.success('QR code deactivated');
      onClose();
    },
    onError: () => {
      toast.error('Failed to deactivate QR code');
    },
  });

  const handleFinalizeAndEnd = () => {
    finalizeMutation.mutate();
  };

  const handleCloseWithoutFinalize = () => {
    deactivateMutation.mutate();
  };

  const handleSimpleClose = () => {
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Attendance QR Code</h2>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  sessionStatus === 'ended'
                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    : sessionStatus === 'active'
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                }`}
              >
                {sessionStatus === 'ended' ? 'Session Ended' : sessionStatus === 'active' ? 'Session Active' : 'Scheduled'}
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {session.title} • {new Date(session.startTime).toLocaleDateString()} at{' '}
              {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <button
            onClick={handleSimpleClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            disabled={finalizeMutation.isPending || deactivateMutation.isPending}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
            {/* Left Column - QR Code & Stats */}
            <div className="space-y-6">
              <div>
                {sessionStatus !== 'ended' && (
                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={() => setActiveTab('qr')}
                      className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === 'qr'
                          ? 'bg-gray-800 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      QR Code
                    </button>
                    <button
                      onClick={() => setActiveTab('manual')}
                      className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === 'manual'
                          ? 'bg-gray-800 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Manual Add
                    </button>
                  </div>
                )}

                {sessionStatus === 'ended' ? (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
                    <p className="text-red-800 dark:text-red-200 font-semibold mb-2">Session has ended</p>
                    <p className="text-sm text-red-700 dark:text-red-300">
                      QR code is no longer available. Use Manual Add to mark remaining attendance.
                    </p>
                  </div>
                ) : sessionStatus === 'scheduled' ? (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 text-center">
                    <p className="text-blue-800 dark:text-blue-200 font-semibold mb-2">Session is scheduled</p>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      This session hasn't started yet. QR code will be available when the session begins.
                    </p>
                  </div>
                ) : activeTab === 'qr' ? (
                  <QRCodeDisplay qrCodeImage={qrData.qrCodeImage} expiresAt={qrData.expiresAt} />
                ) : null}

                {/* Show manual add when: session ended OR (session active AND manual tab selected) */}
                {(sessionStatus === 'ended' || (sessionStatus === 'active' && activeTab === 'manual')) && (
                  <ManualAttendanceAdd sessionId={session._id} bootcampId={bootcampId} />
                )}
              </div>

              {liveData && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    Statistics
                  </h3>
                  <AttendanceStats stats={liveData.stats} />
                </div>
              )}
            </div>

            {/* Right Column - Live Feed */}
            <div className="flex flex-col min-h-0">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Live Attendance Feed
              </h3>
              <div className="flex-1 min-h-0">
                <LiveAttendanceFeed sessionId={session._id} />
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-6 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <h4 className="font-bold text-gray-900 dark:text-white mb-2">Instructions:</h4>
            <ol className="text-sm text-gray-700 dark:text-gray-300 space-y-1 list-decimal list-inside">
              {sessionStatus === 'active' && <li>Students scan the QR code to mark attendance automatically</li>}
              <li>Use "Manual Add" {sessionStatus === 'ended' ? '' : 'tab '}for students with camera issues or to add remaining students</li>
              <li>Monitor the live feed to see who has marked attendance</li>
              <li>Click "Finalize & End Session" when done to mark remaining students as Absent</li>
              <li>Students with approved permissions will be marked as Excused</li>
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleCloseWithoutFinalize}
            className="btn-secondary flex-1"
            disabled={finalizeMutation.isPending || deactivateMutation.isPending}
          >
            {deactivateMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mx-auto" />
            ) : (
              'Deactivate QR & Close'
            )}
          </button>
          <button
            onClick={handleFinalizeAndEnd}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
            disabled={finalizeMutation.isPending || deactivateMutation.isPending}
          >
            {finalizeMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Finalize & End Session
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
