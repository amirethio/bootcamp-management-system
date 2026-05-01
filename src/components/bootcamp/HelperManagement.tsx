import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { helperService, Helper, AddHelperDto, UpdateHelperDto, HelperPermissions } from '@/api/services/helper.service';
import { userService } from '@/api/services/user.service';
import { Plus, Loader2, X, Shield, Search } from 'lucide-react';

interface HelperManagementProps {
  bootcampId: string;
  canManage: boolean;
}

export const HelperManagement = ({ bootcampId, canManage }: HelperManagementProps) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedHelper, setSelectedHelper] = useState<Helper | null>(null);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: helpers, isLoading } = useQuery({
    queryKey: ['helpers', bootcampId],
    queryFn: () => helperService.getAllHelpers(bootcampId),
  });

  const addHelperMutation = useMutation({
    mutationFn: (data: AddHelperDto) => helperService.addHelper(bootcampId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['helpers', bootcampId] });
      setShowAddModal(false);
      setError(null);
      toast.success('Helper added successfully!');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to add helper';
      setError(message);
      toast.error(message);
    },
  });

  const updateHelperMutation = useMutation({
    mutationFn: (data: UpdateHelperDto) => helperService.updateHelper(bootcampId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['helpers', bootcampId] });
      setShowEditModal(false);
      setSelectedHelper(null);
      setError(null);
      toast.success('Helper permissions updated!');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update helper';
      setError(message);
      toast.error(message);
    },
  });

  const deleteHelperMutation = useMutation({
    mutationFn: (helperId: string) => helperService.deleteHelper(bootcampId, helperId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['helpers', bootcampId] });
      setShowDeleteModal(false);
      setSelectedHelper(null);
      toast.success('Helper removed successfully!');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to remove helper';
      setError(message);
      toast.error(message);
    },
  });

  const handleDelete = (helper: Helper) => {
    setSelectedHelper(helper);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (selectedHelper) {
      deleteHelperMutation.mutate(selectedHelper.user._id);
      setShowDeleteModal(false);
      setSelectedHelper(null);
    }
  };

  const handleEdit = (helper: Helper) => {
    setSelectedHelper(helper);
    setShowEditModal(true);
    setError(null);
  };

  const getPermissionBadges = (permissions: HelperPermissions) => {
    const activePermissions = Object.entries(permissions)
      .filter(([_, value]) => value === true)
      .map(([key]) => key);

    if (activePermissions.length === 0) {
      return <span className="text-sm text-gray-500 dark:text-gray-400">No permissions</span>;
    }

    return (
      <div className="flex flex-wrap gap-1">
        {activePermissions.map((perm) => (
          <span
            key={perm}
            className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
          >
            {formatPermissionName(perm)}
          </span>
        ))}
      </div>
    );
  };

  const formatPermissionName = (key: string) => {
    const names: Record<string, string> = {
      studentManagement: 'Students',
      sessions: 'Sessions',
      attendance: 'Attendance',
      content: 'Content',
      tasks: 'Tasks',
      groups: 'Groups',
      analytics: 'Analytics',
    };
    return names[key] || key;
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
      {canManage && (
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Helper Management</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Manage bootcamp helpers and their permissions</p>
          </div>
          <button
            onClick={() => {
              setShowAddModal(true);
              setError(null);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Helper
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Helper
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Permissions
                </th>
                {canManage && (
                  <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {helpers?.map((helper) => (
                <tr key={helper._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 dark:bg-blue-700 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-sm">
                          {helper.user.firstName.charAt(0)}
                          {helper.user.lastName?.charAt(0) || ''}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">
                          {helper.user.firstName} {helper.user.lastName || ''}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{helper.user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {getPermissionBadges(helper.permissions)}
                  </td>
                  {canManage && (
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(helper)}
                          className="px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(helper)}
                          className="px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {(!helpers || helpers.length === 0) && (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <Shield className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
            <p className="font-bold">No helpers assigned yet</p>
            {canManage && (
              <button
                onClick={() => setShowAddModal(true)}
                className="btn-primary mt-4 inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add First Helper
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add Helper Modal */}
      {showAddModal && (
        <AddHelperModal
          onClose={() => {
            setShowAddModal(false);
            setError(null);
          }}
          onSubmit={(data) => addHelperMutation.mutate(data)}
          isLoading={addHelperMutation.isPending}
          error={error}
        />
      )}

      {/* Edit Permissions Modal */}
      {showEditModal && selectedHelper && (
        <EditPermissionsModal
          helper={selectedHelper}
          onClose={() => {
            setShowEditModal(false);
            setSelectedHelper(null);
            setError(null);
          }}
          onSubmit={(data) => updateHelperMutation.mutate(data)}
          isLoading={updateHelperMutation.isPending}
          error={error}
        />
      )}

      {/* Delete Helper Modal */}
      {showDeleteModal && selectedHelper && (
        <DeleteHelperModal
          helper={selectedHelper}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedHelper(null);
          }}
          onConfirm={confirmDelete}
          isLoading={deleteHelperMutation.isPending}
        />
      )}
    </div>
  );
};

interface AddHelperModalProps {
  onClose: () => void;
  onSubmit: (data: AddHelperDto) => void;
  isLoading: boolean;
  error: string | null;
}

const AddHelperModal = ({ onClose, onSubmit, isLoading, error }: AddHelperModalProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [permissions, setPermissions] = useState<HelperPermissions>({
    studentManagement: false,
    sessions: false,
    attendance: false,
    content: false,
    tasks: false,
    groups: false,
    analytics: false,
  });

  // Load all users immediately
  const { data: allUsers, isLoading: isLoadingUsers } = useQuery({
    queryKey: ['users', 'all'],
    queryFn: () => userService.listUsers(),
  });

  // Filter in memory
  const filteredUsers = allUsers?.data.filter(user =>
    searchQuery === '' ||
    user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.username.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUser) {
      onSubmit({ user: selectedUser._id, permissions });
    }
  };

  const handleSelectUser = (user: any) => {
    setSelectedUser(user);
    setSearchQuery('');
  };

  const togglePermission = (key: keyof HelperPermissions) => {
    setPermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const permissionOptions = [
    { key: 'studentManagement' as keyof HelperPermissions, label: 'Student Management', description: 'Add, remove, and manage students' },
    { key: 'sessions' as keyof HelperPermissions, label: 'Sessions', description: 'Create and manage sessions' },
    { key: 'attendance' as keyof HelperPermissions, label: 'Attendance', description: 'Mark and view attendance' },
    { key: 'content' as keyof HelperPermissions, label: 'Content', description: 'Manage bootcamp content' },
    { key: 'tasks' as keyof HelperPermissions, label: 'Tasks', description: 'Create and manage tasks' },
    { key: 'groups' as keyof HelperPermissions, label: 'Groups', description: 'Manage student groups' },
    { key: 'analytics' as keyof HelperPermissions, label: 'Analytics', description: 'View analytics and reports' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add Helper</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800 font-medium">{error}</p>
            </div>
          )}

          {selectedUser ? (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {selectedUser.firstName.charAt(0)}
                      {selectedUser.lastName?.charAt(0) || ''}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white">
                      {selectedUser.firstName} {selectedUser.lastName}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{selectedUser.email}</p>
                    <p className="text-xs text-gray-500">{selectedUser.role}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUser(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="relative mb-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input pl-10"
                  placeholder="Search by name, email, or username"
                />
              </div>

              <div>
                <label className="label">Available Users</label>
                <div className="border border-gray-200 rounded-lg max-h-60 overflow-y-auto">
                  {isLoadingUsers ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-gray-700" />
                    </div>
                  ) : filteredUsers.length > 0 ? (
                    <div className="divide-y divide-gray-200">
                      {filteredUsers.map((user) => (
                        <button
                          key={user._id}
                          type="button"
                          onClick={() => handleSelectUser(user)}
                          className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left"
                        >
                          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">
                              {user.firstName.charAt(0)}
                              {user.lastName?.charAt(0) || ''}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-gray-900 truncate">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-sm text-gray-500 truncate">{user.email}</p>
                            <p className="text-xs text-gray-400">{user.role}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p className="text-sm">No users found</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="label">Permissions</label>
            <div className="space-y-2">
              {permissionOptions.map((option) => (
                <label
                  key={option.key}
                  className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={permissions[option.key] || false}
                    onChange={() => togglePermission(option.key)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{option.label}</p>
                    <p className="text-xs text-gray-500">{option.description}</p>
                  </div>
                </label>
              ))}
            </div>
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
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={isLoading || !selectedUser}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                'Add Helper'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface EditPermissionsModalProps {
  helper: Helper;
  onClose: () => void;
  onSubmit: (data: UpdateHelperDto) => void;
  isLoading: boolean;
  error: string | null;
}

const EditPermissionsModal = ({ helper, onClose, onSubmit, isLoading, error }: EditPermissionsModalProps) => {
  const [permissions, setPermissions] = useState<HelperPermissions>(helper.permissions);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ user: helper.user._id, permissions });
  };

  const togglePermission = (key: keyof HelperPermissions) => {
    setPermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const permissionOptions = [
    { key: 'studentManagement' as keyof HelperPermissions, label: 'Student Management', description: 'Add, remove, and manage students' },
    { key: 'sessions' as keyof HelperPermissions, label: 'Sessions', description: 'Create and manage sessions' },
    { key: 'attendance' as keyof HelperPermissions, label: 'Attendance', description: 'Mark and view attendance' },
    { key: 'content' as keyof HelperPermissions, label: 'Content', description: 'Manage bootcamp content' },
    { key: 'tasks' as keyof HelperPermissions, label: 'Tasks', description: 'Create and manage tasks' },
    { key: 'groups' as keyof HelperPermissions, label: 'Groups', description: 'Manage student groups' },
    { key: 'analytics' as keyof HelperPermissions, label: 'Analytics', description: 'View analytics and reports' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Edit Permissions</h2>
            <p className="text-sm text-gray-500 mt-1">
              {helper.user.firstName} {helper.user.lastName || ''}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800 font-medium">{error}</p>
            </div>
          )}

          <div>
            <label className="label">Permissions</label>
            <div className="space-y-2">
              {permissionOptions.map((option) => (
                <label
                  key={option.key}
                  className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={permissions[option.key] || false}
                    onChange={() => togglePermission(option.key)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{option.label}</p>
                    <p className="text-xs text-gray-500">{option.description}</p>
                  </div>
                </label>
              ))}
            </div>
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

interface DeleteHelperModalProps {
  helper: Helper;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}

const DeleteHelperModal = ({ helper, onClose, onConfirm, isLoading }: DeleteHelperModalProps) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Remove Helper</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" disabled={isLoading}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-800 dark:text-red-200 font-medium">
              ⚠️ This action cannot be undone
            </p>
          </div>

          <p className="text-gray-700 dark:text-gray-300 mb-4">
            Are you sure you want to remove this helper from the bootcamp?
          </p>

          <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {helper.user.firstName.charAt(0)}
                {helper.user.lastName?.charAt(0) || ''}
              </span>
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white">
                {helper.user.firstName} {helper.user.lastName || ''}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{helper.user.email}</p>
            </div>
          </div>

          {helper.permissions && Object.values(helper.permissions).some(v => v) && (
            <div className="mt-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Current permissions will be removed:</p>
              <div className="flex flex-wrap gap-1">
                {Object.entries(helper.permissions)
                  .filter(([_, value]) => value === true)
                  .map(([key]) => (
                    <span
                      key={key}
                      className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700"
                    >
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                  ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button onClick={onClose} className="btn-secondary flex-1" disabled={isLoading}>
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin mx-auto" />
            ) : (
              'Remove Helper'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
