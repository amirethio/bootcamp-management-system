import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { attendancePermissionService, PermissionRequest } from '@/api/services/attendancePermission.service';
import { sessionService } from '@/api/services/session.service';
import { CheckCircle, XCircle, Clock, Loader2, MessageSquare, Calendar } from 'lucide-react';

interface PermissionRequestsComponentProps {
  bootcampId: string;
  isInstructor: boolean;
}

export const PermissionRequestsComponent = ({ bootcampId, isInstructor }: PermissionRequestsComponentProps) => {
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [reason, setReason] = useState('');
  const [reviewingRequest, setReviewingRequest] = useState<PermissionRequest | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const queryClient = useQueryClient();

  // Fetch sessions for the bootcamp (for students to select)
  const { data: sessions } = useQuery({
    queryKey: ['sessions', bootcampId],
    queryFn: () => sessionService.getAll(bootcampId),
    enabled: !isInstructor,
  });

  // Fetch permission requests
  const { data: requests, isLoading } = useQuery({
    queryKey: ['permission-requests', bootcampId],
    queryFn: () =>
      isInstructor
        ? attendancePermissionService.getBootcampRequests(bootcampId)
        : attendancePermissionService.getMyRequests(),
  });

  // Create permission request mutation
  const createRequestMutation = useMutation({
    mutationFn: ({ sessionId, reason }: { sessionId: string; reason: string }) =>
      attendancePermissionService.requestPermission(sessionId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['permission-requests', bootcampId] });
      setShowRequestModal(false);
      setSelectedSessionId('');
      setReason('');
    },
  });

  // Review permission request mutation
  const reviewMutation = useMutation({
    mutationFn: ({ requestId, action, note }: { requestId: string; action: 'approve' | 'reject'; note?: string }) =>
      attendancePermissionService.reviewRequest(requestId, action, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['permission-requests', bootcampId] });
      setReviewingRequest(null);
      setReviewNote('');
    },
  });

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSessionId && reason.trim()) {
      createRequestMutation.mutate({ sessionId: selectedSessionId, reason: reason.trim() });
    }
  };

  const handleReview = (action: 'approve' | 'reject') => {
    if (reviewingRequest) {
      reviewMutation.mutate({
        requestId: reviewingRequest._id,
        action,
        note: reviewNote.trim() || undefined,
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = 'px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1';
    switch (status) {
      case 'Approved':
        return (
          <span className={`${baseClasses} bg-green-100 text-green-700`}>
            <CheckCircle className="w-3 h-3" />
            Approved
          </span>
        );
      case 'Rejected':
        return (
          <span className={`${baseClasses} bg-red-100 text-red-700`}>
            <XCircle className="w-3 h-3" />
            Rejected
          </span>
        );
      case 'Pending':
        return (
          <span className={`${baseClasses} bg-yellow-100 text-yellow-700`}>
            <Clock className="w-3 h-3" />
            Pending
          </span>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!isInstructor && (
        <div className="flex justify-end">
          <button onClick={() => setShowRequestModal(true)} className="btn-primary">
            Request Permission
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {isInstructor ? 'Permission Requests' : 'My Permission Requests'}
          </h3>
        </div>

        <div className="divide-y divide-gray-200">
          {requests && requests.length > 0 ? (
            requests.map((request) => (
              <div key={request._id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3">
                      <h4 className="font-bold text-gray-900 dark:text-white">{request.session.title}</h4>
                      {getStatusBadge(request.status)}
                    </div>

                    {isInstructor && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <div className="w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center">
                          <span className="text-white font-semibold text-xs">
                            {request.student.firstName.charAt(0)}
                            {request.student.lastName?.charAt(0) || ''}
                          </span>
                        </div>
                        <span className="font-medium">
                          {request.student.firstName} {request.student.lastName}
                        </span>
                        <span className="text-gray-400">•</span>
                        <span>{request.student.email}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(request.session.startTime).toLocaleDateString()}</span>
                      </div>
                      <span>
                        {new Date(request.session.startTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        -{' '}
                        {new Date(request.session.endTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reason:</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{request.reason}</p>
                    </div>

                    {request.reviewNote && (
                      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                        <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                          Review Note:
                        </p>
                        <p className="text-sm text-blue-700 dark:text-blue-300">{request.reviewNote}</p>
                        {request.reviewedBy && (
                          <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                            Reviewed by {request.reviewedBy.firstName} {request.reviewedBy.lastName}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {isInstructor && request.status === 'Pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setReviewingRequest(request)}
                        className="btn-primary text-sm"
                      >
                        Review
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-500">
              <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p>No permission requests yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Request Permission Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Request Permission</h2>
              <button
                onClick={() => {
                  setShowRequestModal(false);
                  setSelectedSessionId('');
                  setReason('');
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitRequest} className="p-6 space-y-4">
              <div>
                <label className="label">Select Session</label>
                <select
                  value={selectedSessionId}
                  onChange={(e) => setSelectedSessionId(e.target.value)}
                  className="input"
                  required
                >
                  <option value="">Choose a session...</option>
                  {sessions?.map((session: any) => (
                    <option key={session._id} value={session._id}>
                      {session.title} - {new Date(session.startTime).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Reason for Absence</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="input min-h-[100px]"
                  placeholder="Please explain why you couldn't attend..."
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowRequestModal(false);
                    setSelectedSessionId('');
                    setReason('');
                  }}
                  className="btn-secondary flex-1"
                  disabled={createRequestMutation.isPending}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1"
                  disabled={createRequestMutation.isPending}
                >
                  {createRequestMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : (
                    'Submit Request'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewingRequest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Review Request</h2>
              <button
                onClick={() => {
                  setReviewingRequest(null);
                  setReviewNote('');
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-2">
                <h3 className="font-bold text-gray-900 dark:text-white">{reviewingRequest.session.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Student: {reviewingRequest.student.firstName} {reviewingRequest.student.lastName}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Date: {new Date(reviewingRequest.session.startTime).toLocaleDateString()}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Student's Reason:</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                  {reviewingRequest.reason}
                </p>
              </div>

              <div>
                <label className="label">Review Note (Optional)</label>
                <textarea
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  className="input min-h-[80px]"
                  placeholder="Add a note for the student..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => handleReview('reject')}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                  disabled={reviewMutation.isPending}
                >
                  {reviewMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : (
                    'Reject'
                  )}
                </button>
                <button
                  onClick={() => handleReview('approve')}
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                  disabled={reviewMutation.isPending}
                >
                  {reviewMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : (
                    'Approve'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
