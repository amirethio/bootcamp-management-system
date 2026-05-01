import { useQuery } from '@tanstack/react-query';
import { sessionService, SessionFeedback } from '@/api/services/session.service';
import { Session } from '@/types';
import { X, Star, Loader2, MessageSquare, TrendingUp } from 'lucide-react';

interface SessionFeedbackModalProps {
  bootcampId: string;
  session: Session;
  onClose: () => void;
}

export const SessionFeedbackModal = ({ bootcampId, session, onClose }: SessionFeedbackModalProps) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['session-feedback', bootcampId, session._id],
    queryFn: () => sessionService.getSessionFeedback(bootcampId, session._id),
  });

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const renderRatingBar = (rating: number, count: number, total: number) => {
    const percentage = total > 0 ? (count / total) * 100 : 0;
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-700 w-8">{rating} ★</span>
        <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
          <div
            className="bg-yellow-400 h-full transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="text-sm text-gray-600 w-12 text-right">{count}</span>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Session Feedback</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{session.title}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-gray-700" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800 font-medium">
                Failed to load feedback. Please try again.
              </p>
            </div>
          ) : data?.data ? (
            <div className="space-y-6">
              {/* Statistics Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Average Rating */}
                <div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg p-6 border border-yellow-200 dark:border-yellow-800">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-yellow-600" />
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Average Rating
                    </h3>
                  </div>
                  <div className="flex items-end gap-3">
                    <span className="text-4xl font-bold text-gray-900 dark:text-white">
                      {data.data.stats.averageRating.toFixed(1)}
                    </span>
                    <div className="mb-2">
                      {renderStars(Math.round(data.data.stats.averageRating))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    Based on {data.data.stats.total} {data.data.stats.total === 1 ? 'response' : 'responses'}
                  </p>
                </div>

                {/* Rating Distribution */}
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2 mb-4">
                    <MessageSquare className="w-5 h-5 text-gray-600" />
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Rating Distribution
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <div key={rating}>
                        {renderRatingBar(
                          rating,
                          data.data.stats.ratingDistribution[rating as keyof typeof data.data.stats.ratingDistribution],
                          data.data.stats.total
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Individual Feedback */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Student Feedback ({data.data.feedbacks.length})
                </h3>
                {data.data.feedbacks.length > 0 ? (
                  <div className="space-y-4">
                    {data.data.feedbacks.map((feedback: SessionFeedback) => (
                      <div
                        key={feedback._id}
                        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-white font-bold text-sm">
                                {feedback.student.firstName.charAt(0)}
                                {feedback.student.lastName.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {feedback.student.firstName} {feedback.student.lastName}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {new Date(feedback.createdAt).toLocaleDateString()} at{' '}
                                {new Date(feedback.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                          </div>
                          {renderStars(feedback.rating)}
                        </div>
                        {feedback.comment && (
                          <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed pl-13">
                            {feedback.comment}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-700">
                    <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600 dark:text-gray-400">No feedback submitted yet</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 dark:text-gray-400">No feedback data available</p>
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 p-6">
          <button onClick={onClose} className="btn-secondary w-full">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
