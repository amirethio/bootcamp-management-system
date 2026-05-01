import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { feedbackService } from '@/api/services/feedback.service';
import { Star, MessageSquare, Loader2 } from 'lucide-react';

interface FeedbackComponentProps {
  bootcampId: string;
  sessionId?: string;
  isInstructor: boolean;
}

export const FeedbackComponent = ({ bootcampId, sessionId, isInstructor }: FeedbackComponentProps) => {
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const queryClient = useQueryClient();

  const { data: feedbackData, isLoading } = useQuery({
    queryKey: isInstructor ? ['feedback', 'instructor', bootcampId] : ['feedback', 'student', bootcampId],
    queryFn: () => isInstructor
      ? feedbackService.getBootcampFeedback(bootcampId)
      : feedbackService.getMyFeedback(bootcampId),
  });

  const submitMutation = useMutation({
    mutationFn: (data: { rating: number; comment?: string; difficulty?: 'Easy' | 'Medium' | 'Hard' }) =>
      feedbackService.submitFeedback(sessionId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] });
      setShowForm(false);
      setRating(0);
      setComment('');
      setDifficulty('Medium');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sessionId && rating > 0) {
      submitMutation.mutate({
        rating,
        comment: comment || undefined,
        difficulty,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700" />
      </div>
    );
  }

  if (isInstructor) {
    // Instructor view - show aggregated feedback
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Session Feedback</h2>
        </div>

        {feedbackData && Array.isArray(feedbackData) && feedbackData.length > 0 ? (
          <div className="space-y-4">
            {feedbackData.map((sessionFeedback: any) => (
              <div key={sessionFeedback.session._id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">{sessionFeedback.session.title}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(sessionFeedback.session.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                      {sessionFeedback.averageRating.toFixed(1)}
                    </span>
                    <span className="text-sm text-gray-500">/ 5</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Responses</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{sessionFeedback.totalResponses}</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Easy</p>
                    <p className="text-2xl font-bold text-green-600 mt-1">{sessionFeedback.difficultyBreakdown?.easy || 0}</p>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Medium</p>
                    <p className="text-2xl font-bold text-orange-600 mt-1">{sessionFeedback.difficultyBreakdown?.medium || 0}</p>
                  </div>
                </div>

                {sessionFeedback.feedbacks && sessionFeedback.feedbacks.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-gray-900 dark:text-white">Comments</h4>
                    {sessionFeedback.feedbacks.slice(0, 3).map((fb: any) => (
                      <div key={fb._id} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < fb.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        {fb.comment && <p className="text-sm text-gray-700">{fb.comment}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p>No feedback submitted yet</p>
          </div>
        )}
      </div>
    );
  }

  // Student view - submit feedback
  return (
    <div className="space-y-6">
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <MessageSquare className="w-4 h-4" />
          Submit Feedback
        </button>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Session Feedback</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">
                How would you rate this session?
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Difficulty Level
              </label>
              <div className="flex gap-3">
                {(['Easy', 'Medium', 'Hard'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      difficulty === level
                        ? 'bg-gray-800 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Additional Comments (Optional)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="input min-h-[120px]"
                placeholder="Share your thoughts about this session..."
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={rating === 0 || submitMutation.isPending}
                className="btn-primary flex-1"
              >
                {submitMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                ) : (
                  'Submit Feedback'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
