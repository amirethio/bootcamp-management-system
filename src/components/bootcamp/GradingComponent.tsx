import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskService } from '@/api/services/task.service';
import { Submission } from '@/types';
import { CheckCircle, Clock, FileText, Loader2, X } from 'lucide-react';

interface GradingComponentProps {
  bootcampId: string;
  taskId: string;
  maxGrade: number;
}

export const GradingComponent = ({ bootcampId, taskId, maxGrade }: GradingComponentProps) => {
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [grade, setGrade] = useState<number>(0);
  const [feedback, setFeedback] = useState('');
  const queryClient = useQueryClient();

  const { data: submissions, isLoading } = useQuery({
    queryKey: ['submissions', bootcampId, taskId],
    queryFn: () => taskService.getSubmissions(bootcampId, taskId),
  });

  const gradeMutation = useMutation({
    mutationFn: (data: { submissionId: string; grade: number; feedback?: string }) =>
      taskService.gradeSubmission(bootcampId, taskId, data.submissionId, {
        grade: data.grade,
        feedback: data.feedback,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submissions', bootcampId, taskId] });
      setSelectedSubmission(null);
      setGrade(0);
      setFeedback('');
    },
  });

  const handleGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSubmission && grade >= 0 && grade <= maxGrade) {
      gradeMutation.mutate({
        submissionId: selectedSubmission._id,
        grade,
        feedback: feedback || undefined,
      });
    }
  };

  const getStatusBadge = (submission: Submission) => {
    if (submission.score !== undefined) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
          <CheckCircle className="w-3 h-3" />
          Graded
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
        <Clock className="w-3 h-3" />
        Pending
      </span>
    );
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
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Submissions</h2>
          <p className="text-sm text-gray-500 mt-1">
            {submissions?.filter((s: Submission) => s.score !== undefined).length || 0} of {submissions?.length || 0} graded
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Submitted
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Grade
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200">
              {submissions?.map((submission) => {
                const student = typeof submission.student === 'object' ? submission.student : null;
                return (
                <tr key={submission._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {student ? `${student.firstName.charAt(0)}${student.lastName?.charAt(0) || ''}` : 'ST'}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">
                          {student ? `${student.firstName} ${student.lastName || ''}` : 'Student'}
                        </p>
                        <p className="text-sm text-gray-500">{student?.email || ''}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-700">
                      {new Date(submission.createdAt).toLocaleString()}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(submission)}
                  </td>
                  <td className="px-6 py-4">
                    {submission.score !== undefined ? (
                      <span className="text-lg font-bold text-green-600">
                        {submission.score}/{maxGrade}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        setSelectedSubmission(submission);
                        setGrade(submission.score || 0);
                        setFeedback(submission.instructorFeedback || '');
                      }}
                      className="text-gray-700 hover:text-gray-800 font-medium text-sm"
                    >
                      {submission.score !== undefined ? 'Edit Grade' : 'Grade'}
                    </button>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>

        {(!submissions || submissions.length === 0) && (
          <div className="text-center py-12 text-gray-500">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p>No submissions yet</p>
          </div>
        )}
      </div>

      {/* Grading Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Grade Submission</h2>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">Student</h3>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {typeof selectedSubmission.student === 'object'
                    ? `${selectedSubmission.student.firstName} ${selectedSubmission.student.lastName}`
                    : 'Student'}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">Submission</h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  {selectedSubmission.fileUrl && (
                    <a
                      href={selectedSubmission.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 font-medium block"
                    >
                      View File Attachment
                    </a>
                  )}
                  {selectedSubmission.githubLink && (
                    <a
                      href={selectedSubmission.githubLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 font-medium block"
                    >
                      View Project Link
                    </a>
                  )}
                  {!selectedSubmission.fileUrl && !selectedSubmission.githubLink && (
                    <p className="text-gray-500 text-sm">No submission files</p>
                  )}
                </div>
              </div>

              <form onSubmit={handleGradeSubmit} className="space-y-4">
                <div>
                  <label className="label">
                    Grade (out of {maxGrade})
                  </label>
                  <input
                    type="number"
                    value={grade}
                    onChange={(e) => setGrade(Number(e.target.value))}
                    className="input"
                    min="0"
                    max={maxGrade}
                    step="0.5"
                    required
                  />
                </div>

                <div>
                  <label className="label">Feedback (Optional)</label>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="input min-h-[120px]"
                    placeholder="Provide feedback to the student..."
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedSubmission(null)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={gradeMutation.isPending}
                    className="btn-primary flex-1"
                  >
                    {gradeMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                    ) : (
                      'Submit Grade'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
