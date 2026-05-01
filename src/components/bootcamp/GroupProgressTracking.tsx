import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { groupProgressService, GroupProgress, CreateProgressDto, UpdateProgressDto } from '@/api/services/group-progress.service';
import { TrendingUp, Plus, Edit, Loader2, X, ExternalLink, Calendar, AlertCircle } from 'lucide-react';

interface GroupProgressTrackingProps {
  bootcampId: string;
  groupId?: string; // If provided, show progress for specific group
  canManage: boolean;
}

export const GroupProgressTracking = ({ bootcampId, groupId, canManage }: GroupProgressTrackingProps) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProgress, setSelectedProgress] = useState<GroupProgress | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<number | undefined>(undefined);
  const [showMissingGroups, setShowMissingGroups] = useState(false);
  const queryClient = useQueryClient();

  // Fetch progress based on context (group-specific or bootcamp-wide)
  const { data: progressList, isLoading, error } = useQuery({
    queryKey: groupId ? ['group-progress', bootcampId, groupId] : ['bootcamp-progress', bootcampId, selectedWeek],
    queryFn: () =>
      groupId
        ? groupProgressService.getGroupProgress(bootcampId, groupId)
        : groupProgressService.getAllWeekProgress(bootcampId, selectedWeek),
    retry: 1,
  });

  const { data: missingGroups } = useQuery({
    queryKey: ['missing-groups', bootcampId, selectedWeek],
    queryFn: () => groupProgressService.getMissingGroups(bootcampId, selectedWeek!),
    enabled: showMissingGroups && !!selectedWeek,
  });

  const createProgressMutation = useMutation({
    mutationFn: (data: CreateProgressDto) => groupProgressService.createProgress(bootcampId, groupId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group-progress', bootcampId, groupId] });
      queryClient.invalidateQueries({ queryKey: ['bootcamp-progress', bootcampId] });
      setShowCreateModal(false);
    },
  });

  const updateProgressMutation = useMutation({
    mutationFn: ({ progressId, data }: { progressId: string; data: UpdateProgressDto }) =>
      groupProgressService.updateProgress(bootcampId, groupId!, progressId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group-progress', bootcampId, groupId] });
      queryClient.invalidateQueries({ queryKey: ['bootcamp-progress', bootcampId] });
      setShowEditModal(false);
      setSelectedProgress(null);
    },
  });

  const handleEdit = (progress: GroupProgress) => {
    setSelectedProgress(progress);
    setShowEditModal(true);
  };

  const groupByWeek = (progress: GroupProgress[]) => {
    const grouped: Record<number, GroupProgress[]> = {};
    progress.forEach((p) => {
      if (!grouped[p.weekNumber]) {
        grouped[p.weekNumber] = [];
      }
      grouped[p.weekNumber].push(p);
    });
    return grouped;
  };

  const weeks = progressList ? Object.keys(groupByWeek(progressList)).map(Number).sort((a, b) => b - a) : [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-red-500 dark:text-red-400 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          Failed to Load Progress
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          {(error as any)?.response?.data?.message || (error as any)?.message || 'An error occurred while loading progress data.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Progress Tracking</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {groupId ? 'Track your group progress' : 'View all group submissions'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!groupId && (
            <>
              <select
                value={selectedWeek || ''}
                onChange={(e) => setSelectedWeek(e.target.value ? Number(e.target.value) : undefined)}
                className="input"
              >
                <option value="">All Weeks</option>
                {weeks.map((week) => (
                  <option key={week} value={week}>
                    Week {week}
                  </option>
                ))}
              </select>
              {selectedWeek && (
                <button
                  onClick={() => setShowMissingGroups(!showMissingGroups)}
                  className="btn-secondary flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4" />
                  {showMissingGroups ? 'Hide' : 'Show'} Missing
                </button>
              )}
            </>
          )}
          {groupId && canManage && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Submit Progress
            </button>
          )}
        </div>
      </div>

      {showMissingGroups && missingGroups && missingGroups.length > 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
            <div>
              <h3 className="font-bold text-yellow-900 dark:text-yellow-200">Missing Submissions (Week {selectedWeek})</h3>
              <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                {missingGroups.length} group(s) haven't submitted yet
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {missingGroups.map((group: any) => (
                  <span key={group._id} className="px-2 py-1 bg-yellow-100 dark:bg-yellow-800/30 text-yellow-800 dark:text-yellow-200 rounded text-sm font-medium">
                    {group.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {(!progressList || progressList.length === 0) ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <TrendingUp className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
          <p className="font-bold">No progress submissions yet</p>
          {groupId && canManage && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary mt-4 inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Submit First Progress
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupByWeek(progressList))
            .sort(([a], [b]) => Number(b) - Number(a))
            .map(([week, submissions]) => (
              <div key={week} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    <h3 className="font-bold text-gray-900 dark:text-white">Week {week}</h3>
                    <span className="text-sm text-gray-500 dark:text-gray-400">({submissions.length} submission{submissions.length !== 1 ? 's' : ''})</span>
                  </div>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {submissions.map((progress) => (
                    <div key={progress._id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900 dark:text-white text-lg">{progress.title}</h4>
                          <p className="text-gray-600 dark:text-gray-300 mt-2">{progress.description}</p>
                          <div className="flex items-center gap-4 mt-3">
                            <a
                              href={progress.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium text-sm flex items-center gap-1"
                            >
                              <ExternalLink className="w-4 h-4" />
                              View Submission
                            </a>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              Submitted by {progress.submittedBy.firstName} {progress.submittedBy.lastName || ''}
                            </span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              {new Date(progress.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        {groupId && canManage && (
                          <button
                            onClick={() => handleEdit(progress)}
                            className="p-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                            title="Edit progress"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Create Progress Modal */}
      {showCreateModal && groupId && (
        <CreateProgressModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={(data) => createProgressMutation.mutate(data)}
          isLoading={createProgressMutation.isPending}
        />
      )}

      {/* Edit Progress Modal */}
      {showEditModal && selectedProgress && groupId && (
        <EditProgressModal
          progress={selectedProgress}
          onClose={() => {
            setShowEditModal(false);
            setSelectedProgress(null);
          }}
          onSubmit={(data) => updateProgressMutation.mutate({ progressId: selectedProgress._id, data })}
          isLoading={updateProgressMutation.isPending}
        />
      )}
    </div>
  );
};

interface CreateProgressModalProps {
  onClose: () => void;
  onSubmit: (data: CreateProgressDto) => void;
  isLoading: boolean;
}

const CreateProgressModal = ({ onClose, onSubmit, isLoading }: CreateProgressModalProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [link, setLink] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && description.trim() && link.trim()) {
      onSubmit({
        title: title.trim(),
        description: description.trim(),
        link: link.trim(),
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Submit Progress</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              placeholder="Enter progress title"
              required
            />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input min-h-[100px]"
              placeholder="Describe what your group accomplished this week"
              required
            />
          </div>

          <div>
            <label className="label">Link</label>
            <input
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="input"
              placeholder="https://github.com/your-repo or https://drive.google.com/..."
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Link to your project repository, demo, or documentation
            </p>
          </div>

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

interface EditProgressModalProps {
  progress: GroupProgress;
  onClose: () => void;
  onSubmit: (data: UpdateProgressDto) => void;
  isLoading: boolean;
}

const EditProgressModal = ({ progress, onClose, onSubmit, isLoading }: EditProgressModalProps) => {
  const [title, setTitle] = useState(progress.title);
  const [description, setDescription] = useState(progress.description);
  const [link, setLink] = useState(progress.link);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updates: UpdateProgressDto = {};

    if (title.trim() !== progress.title) {
      updates.title = title.trim();
    }
    if (description.trim() !== progress.description) {
      updates.description = description.trim();
    }
    if (link.trim() !== progress.link) {
      updates.link = link.trim();
    }

    if (Object.keys(updates).length > 0) {
      onSubmit(updates);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Edit Progress</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              placeholder="Enter progress title"
              required
            />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input min-h-[100px]"
              placeholder="Describe what your group accomplished this week"
              required
            />
          </div>

          <div>
            <label className="label">Link</label>
            <input
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="input"
              placeholder="https://github.com/your-repo or https://drive.google.com/..."
              required
            />
          </div>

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
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
