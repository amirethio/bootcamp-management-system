import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { submissionService, Task, Submission, SubmitTaskDto, UpdateSubmissionDto } from '@/api/services/submission.service';
import { CheckCircle, Clock, Upload, Loader2, X, FileText, Github, AlertCircle } from 'lucide-react';

export const StudentTaskSubmission = () => {
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showResubmitModal, setShowResubmitModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const queryClient = useQueryClient();

  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ['student-tasks'],
    queryFn: () => submissionService.getAssignedTasks(),
  });

  const { data: submissions, isLoading: submissionsLoading } = useQuery({
    queryKey: ['student-submissions'],
    queryFn: () => submissionService.getPersonalSubmissions(),
  });

  const submitTaskMutation = useMutation({
    mutationFn: ({ taskId, data }: { taskId: string; data: SubmitTaskDto }) =>
      submissionService.submitTask(taskId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['student-submissions'] });
      setShowSubmitModal(false);
      setSelectedTask(null);
    },
  });

  const updateSubmissionMutation = useMutation({
    mutationFn: ({ submissionId, data }: { submissionId: string; data: UpdateSubmissionDto }) =>
      submissionService.updateSubmission(submissionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-submissions'] });
      setShowResubmitModal(false);
      setSelectedSubmission(null);
    },
  });

  const handleSubmit = (task: Task) => {
    setSelectedTask(task);
    setShowSubmitModal(true);
  };

  const handleResubmit = (submission: Submission) => {
    setSelectedSubmission(submission);
    setShowResubmitModal(true);
  };

  const getSubmissionForTask = (taskId: string) => {
    return submissions?.find((s) => s.task._id === taskId);
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = 'px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center gap-1';
    switch (status) {
      case 'Graded':
        return `${baseClasses} bg-green-100 text-green-700`;
      case 'Pending':
        return `${baseClasses} bg-yellow-100 text-yellow-700`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-700`;
    }
  };

  const isOverdue = (deadline: string) => {
    return new Date(deadline) < new Date();
  };

  if (tasksLoading || submissionsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">My Tasks</h2>
        <p className="text-gray-600 mt-1">View and submit your assigned tasks</p>
      </div>

      {(!tasks || tasks.length === 0) ? (
        <div className="text-center py-12 text-gray-500">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="font-bold">No tasks assigned yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => {
            const submission = getSubmissionForTask(task._id);
            const overdue = isOverdue(task.deadline);

            return (
              <div
                key={task._id}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-gray-900 text-lg">{task.title}</h3>
                      {submission && (
                        <span className={getStatusBadge(submission.status)}>
                          {submission.status === 'Graded' ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {submission.status}
                        </span>
                      )}
                      {!submission && overdue && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-red-100 text-red-700 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Overdue
                        </span>
                      )}
                    </div>

                    <p className="text-gray-600 mb-3">{task.description}</p>

                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Bootcamp: {task.bootcamp.name}</span>
                      <span>•</span>
                      <span>
                        Deadline: {new Date(task.deadline).toLocaleDateString()} at{' '}
                        {new Date(task.deadline).toLocaleTimeString()}
                      </span>
                      <span>•</span>
                      <span>Type: {task.submissionType}</span>
                    </div>

                    {submission && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-bold text-gray-900">Your Submission (v{submission.version})</p>
                          {submission.status === 'Graded' && submission.score !== undefined && (
                            <span className="text-lg font-bold text-gray-700">
                              Score: {submission.score}
                            </span>
                          )}
                        </div>

                        <div className="space-y-2">
                          {submission.fileUrl && (
                            <a
                              href={submission.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-gray-700 hover:text-gray-800 font-medium text-sm flex items-center gap-1"
                            >
                              <FileText className="w-4 h-4" />
                              View Submitted File
                            </a>
                          )}
                          {submission.githubLink && (
                            <a
                              href={submission.githubLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-gray-700 hover:text-gray-800 font-medium text-sm flex items-center gap-1"
                            >
                              <Github className="w-4 h-4" />
                              View Project Link
                            </a>
                          )}
                          {submission.instructorFeedback && submission.status === 'Graded' && (
                            <div className="mt-2">
                              <p className="text-sm font-bold text-gray-700">Instructor Feedback:</p>
                              <p className="text-sm text-gray-600 mt-1">{submission.instructorFeedback}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="ml-4">
                    {!submission ? (
                      <button
                        onClick={() => handleSubmit(task)}
                        className="btn-primary flex items-center gap-2"
                      >
                        <Upload className="w-4 h-4" />
                        Submit
                      </button>
                    ) : submission.status === 'Pending' ? (
                      <button
                        onClick={() => handleResubmit(submission)}
                        className="btn-secondary flex items-center gap-2"
                      >
                        <Upload className="w-4 h-4" />
                        Resubmit
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submit Task Modal */}
      {showSubmitModal && selectedTask && (
        <SubmitTaskModal
          task={selectedTask}
          onClose={() => {
            setShowSubmitModal(false);
            setSelectedTask(null);
          }}
          onSubmit={(data) => submitTaskMutation.mutate({ taskId: selectedTask._id, data })}
          isLoading={submitTaskMutation.isPending}
        />
      )}

      {/* Resubmit Modal */}
      {showResubmitModal && selectedSubmission && (
        <ResubmitModal
          submission={selectedSubmission}
          onClose={() => {
            setShowResubmitModal(false);
            setSelectedSubmission(null);
          }}
          onSubmit={(data) => updateSubmissionMutation.mutate({ submissionId: selectedSubmission._id, data })}
          isLoading={updateSubmissionMutation.isPending}
        />
      )}
    </div>
  );
};

interface SubmitTaskModalProps {
  task: Task;
  onClose: () => void;
  onSubmit: (data: SubmitTaskDto) => void;
  isLoading: boolean;
}

const SubmitTaskModal = ({ task, onClose, onSubmit, isLoading }: SubmitTaskModalProps) => {
  const [githubLink, setGithubLink] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data: SubmitTaskDto = {};

    if (githubLink.trim()) {
      data.githubLink = githubLink.trim();
    }

    if (file) {
      data.file = file;
    }

    onSubmit(data);
  };

  const requiresFile = task.submissionType === 'File' || task.submissionType === 'Both';
  const requiresGithub = task.submissionType === 'Link' || task.submissionType === 'Both';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Submit Task</h2>
            <p className="text-sm text-gray-500 mt-1">{task.title}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {requiresGithub && (
            <div>
              <label className="label">
                Project Link {task.submissionType === 'Link' && <span className="text-red-500">*</span>}
              </label>
              <input
                type="url"
                value={githubLink}
                onChange={(e) => setGithubLink(e.target.value)}
                className="input"
                placeholder="https://github.com/username/repo or any project link"
                required={task.submissionType === 'Link'}
              />
            </div>
          )}

          {requiresFile && (
            <div>
              <label className="label">
                Upload File {task.submissionType === 'File' && <span className="text-red-500">*</span>}
              </label>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="input"
                required={task.submissionType === 'File'}
              />
              {file && (
                <p className="text-xs text-gray-500 mt-1">
                  Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                'Submit'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ResubmitModalProps {
  submission: Submission;
  onClose: () => void;
  onSubmit: (data: UpdateSubmissionDto) => void;
  isLoading: boolean;
}

const ResubmitModal = ({ submission, onClose, onSubmit, isLoading }: ResubmitModalProps) => {
  const [githubLink, setGithubLink] = useState(submission.githubLink || '');
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data: UpdateSubmissionDto = {};

    if (githubLink.trim() !== submission.githubLink) {
      data.githubLink = githubLink.trim();
    }

    if (file) {
      data.file = file;
    }

    if (Object.keys(data).length > 0) {
      onSubmit(data);
    } else {
      onClose();
    }
  };

  const requiresFile = submission.task.submissionType === 'File' || submission.task.submissionType === 'Both';
  const requiresGithub = submission.task.submissionType === 'Link' || submission.task.submissionType === 'Both';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Resubmit Task</h2>
            <p className="text-sm text-gray-500 mt-1">{submission.task.title} (v{submission.version + 1})</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {requiresGithub && (
            <div>
              <label className="label">Project Link</label>
              <input
                type="url"
                value={githubLink}
                onChange={(e) => setGithubLink(e.target.value)}
                className="input"
                placeholder="https://github.com/username/repo or any project link"
              />
            </div>
          )}

          {requiresFile && (
            <div>
              <label className="label">Upload New File (optional)</label>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="input"
              />
              {file && (
                <p className="text-xs text-gray-500 mt-1">
                  Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                'Resubmit'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
