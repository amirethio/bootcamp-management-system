import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { rosterService, Enrollment, UpdateStatusDto } from '@/api/services/roster.service';
import { userService, CreateUserByInstructorDto } from '@/api/services/user.service';
import { Users, Plus, Loader2, X, Search, ChevronDown } from 'lucide-react';

interface RosterManagementProps {
  bootcampId: string;
  canManage: boolean;
}

export const RosterManagement = ({ bootcampId, canManage }: RosterManagementProps) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);
  const queryClient = useQueryClient();

  const { data: students, isLoading } = useQuery({
    queryKey: ['roster', bootcampId],
    queryFn: () => rosterService.listStudents(bootcampId),
  });

  const bulkAddMutation = useMutation({
    mutationFn: (studentIds: string[]) => rosterService.bulkAddStudents(bootcampId, { students: studentIds }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roster', bootcampId] });
      queryClient.invalidateQueries({ queryKey: ['bootcamps'] });
      setShowAddModal(false);
      toast.success('Students added successfully!');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to add students';
      toast.error(message);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ studentId, status }: { studentId: string; status: UpdateStatusDto['status'] }) =>
      rosterService.updateStatus(bootcampId, studentId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roster', bootcampId] });
      toast.success('Student status updated!');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to update status';
      toast.error(message);
    },
  });

  const removeStudentMutation = useMutation({
    mutationFn: (studentId: string) => rosterService.removeStudent(bootcampId, studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roster', bootcampId] });
      toast.success('Student removed successfully!');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to remove student';
      toast.error(message);
    },
  });

  const handleStatusChange = (studentId: string, status: UpdateStatusDto['status']) => {
    updateStatusMutation.mutate({ studentId, status });
    setShowStatusModal(false);
    setSelectedEnrollment(null);
  };

  const handleRemoveStudent = (enrollment: Enrollment) => {
    setSelectedEnrollment(enrollment);
    setShowRemoveModal(true);
  };

  const confirmRemoveStudent = () => {
    if (selectedEnrollment) {
      removeStudentMutation.mutate(selectedEnrollment.student._id);
      setShowRemoveModal(false);
      setSelectedEnrollment(null);
    }
  };

  const openStatusModal = (enrollment: Enrollment) => {
    setSelectedEnrollment(enrollment);
    setShowStatusModal(true);
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = 'px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide';
    switch (status) {
      case 'active':
        return `${baseClasses} bg-green-100 text-green-700`;
      case 'dropped':
        return `${baseClasses} bg-red-100 text-red-700`;
      case 'completed':
        return `${baseClasses} bg-blue-100 text-blue-700`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-700`;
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
      {canManage && (
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Student Roster</h2>
            <p className="text-gray-600 mt-1">Manage student enrollment and status</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Students
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Joined Date
                </th>
                {canManage && (
                  <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200">
              {students?.filter(enrollment => enrollment.student != null).map((enrollment) => (
                <tr key={enrollment._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-sm">
                          {enrollment.student.firstName.charAt(0)}
                          {enrollment.student.lastName?.charAt(0) || ''}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">
                          {enrollment.student.firstName} {enrollment.student.lastName || ''}
                        </p>
                        <p className="text-sm text-gray-500">{enrollment.student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {canManage ? (
                      <button
                        onClick={() => openStatusModal(enrollment)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide transition-colors hover:opacity-80"
                        style={{
                          backgroundColor: enrollment.status === 'active' ? '#dcfce7' : enrollment.status === 'dropped' ? '#fee2e2' : '#dbeafe',
                          color: enrollment.status === 'active' ? '#15803d' : enrollment.status === 'dropped' ? '#991b1b' : '#1e40af',
                        }}
                      >
                        {enrollment.status}
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    ) : (
                      <span className={getStatusBadge(enrollment.status)}>
                        {enrollment.status}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-700">
                      {new Date(enrollment.joinedAt).toLocaleDateString()}
                    </p>
                  </td>
                  {canManage && (
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleRemoveStudent(enrollment)}
                          className="px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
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

        {(!students || students.length === 0) && (
          <div className="text-center py-12 text-gray-500">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="font-bold">No students enrolled yet</p>
            {canManage && (
              <button
                onClick={() => setShowAddModal(true)}
                className="btn-primary mt-4 inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add First Student
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add Students Modal */}
      {showAddModal && (
        <AddStudentsModal
          onClose={() => setShowAddModal(false)}
          onSubmit={(studentIds) => bulkAddMutation.mutate(studentIds)}
          isLoading={bulkAddMutation.isPending}
          bootcampId={bootcampId}
        />
      )}

      {/* Change Status Modal */}
      {showStatusModal && selectedEnrollment && (
        <ChangeStatusModal
          enrollment={selectedEnrollment}
          onClose={() => {
            setShowStatusModal(false);
            setSelectedEnrollment(null);
          }}
          onSubmit={(status) => handleStatusChange(selectedEnrollment.student._id, status)}
        />
      )}

      {/* Remove Student Modal */}
      {showRemoveModal && selectedEnrollment && (
        <RemoveStudentModal
          enrollment={selectedEnrollment}
          onClose={() => {
            setShowRemoveModal(false);
            setSelectedEnrollment(null);
          }}
          onConfirm={confirmRemoveStudent}
          isLoading={removeStudentMutation.isPending}
        />
      )}
    </div>
  );
};

interface AddStudentsModalProps {
  onClose: () => void;
  onSubmit: (studentIds: string[]) => void;
  isLoading: boolean;
  bootcampId: string;
}

const AddStudentsModal = ({ onClose, onSubmit, isLoading, bootcampId }: AddStudentsModalProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'existing' | 'create'>('existing');
  const [newUserForm, setNewUserForm] = useState({
    email: '',
    firstName: '',
    lastName: '',
    username: '',
  });
  const [createError, setCreateError] = useState('');
  const queryClient = useQueryClient();

  // Load all students immediately
  const { data: allStudents, isLoading: isLoadingStudents } = useQuery({
    queryKey: ['users', 'students'],
    queryFn: () => userService.listUsers({ role: 'Student' }),
  });

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: (userData: CreateUserByInstructorDto & { bootcampId: string }) =>
      userService.createUserByInstructor(userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users', 'students'] });
      queryClient.invalidateQueries({ queryKey: ['roster', bootcampId] });
      setNewUserForm({
        email: '',
        firstName: '',
        lastName: '',
        username: '',
      });
      setCreateError('');
      setActiveTab('existing');
      toast.success('User created and added to bootcamp! Password sent to their email.');
      onClose();
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to create user';
      setCreateError(message);
      toast.error(message);
    },
  });

  const filteredStudents = allStudents?.data.filter(student =>
    searchQuery === '' ||
    student.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.username.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStudents.length > 0) {
      onSubmit(selectedStudents.map(s => s._id));
    }
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    if (bootcampId) {
      createUserMutation.mutate({ ...newUserForm, bootcampId });
    }
  };

  const handleToggleStudent = (student: any) => {
    setSelectedStudents(prev => {
      const exists = prev.find(s => s._id === student._id);
      if (exists) {
        return prev.filter(s => s._id !== student._id);
      } else {
        return [...prev, student];
      }
    });
  };

  const handleRemoveStudent = (studentId: string) => {
    setSelectedStudents(prev => prev.filter(s => s._id !== studentId));
  };

  const isSelected = (studentId: string) => {
    return selectedStudents.some(s => s._id === studentId);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add Students</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('existing')}
            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'existing'
                ? 'text-gray-900 border-b-2 border-gray-900'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Select Existing Users
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'create'
                ? 'text-gray-900 border-b-2 border-gray-900'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Create New User
          </button>
        </div>

        {/* Existing Users Tab */}
        {activeTab === 'existing' && (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="label">Search Students</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input pl-10"
                  placeholder="Search by name, email, or username"
                />
              </div>
            </div>

            {selectedStudents.length > 0 && (
              <div>
                <label className="label">Selected Students ({selectedStudents.length})</label>
                <div className="border border-gray-200 rounded-lg p-3 space-y-2 max-h-40 overflow-y-auto">
                  {selectedStudents.map((student) => (
                    <div
                      key={student._id}
                      className="flex items-center justify-between bg-gray-100 p-2 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-xs">
                            {student.firstName.charAt(0)}
                            {student.lastName?.charAt(0) || ''}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 dark:text-white">
                            {student.firstName} {student.lastName}
                          </p>
                          <p className="text-xs text-gray-500">{student.email}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveStudent(student._id)}
                        className="text-gray-400 hover:text-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="label">Available Students</label>
              <div className="border border-gray-200 rounded-lg max-h-80 overflow-y-auto">
                {isLoadingStudents ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-gray-700" />
                  </div>
                ) : filteredStudents.length > 0 ? (
                  <div className="divide-y divide-gray-200">
                    {filteredStudents.map((student) => (
                      <label
                        key={student._id}
                        className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected(student._id)}
                          onChange={() => handleToggleStudent(student)}
                          className="w-4 h-4 rounded border-gray-300 text-gray-700 focus:ring-gray-500"
                        />
                        <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold text-sm">
                            {student.firstName.charAt(0)}
                            {student.lastName?.charAt(0) || ''}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 truncate">
                            {student.firstName} {student.lastName}
                          </p>
                          <p className="text-sm text-gray-500 truncate">{student.email}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p className="text-sm">No students found</p>
                  </div>
                )}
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
                disabled={isLoading || selectedStudents.length === 0}
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                ) : (
                  `Add ${selectedStudents.length} Student${selectedStudents.length !== 1 ? 's' : ''}`
                )}
              </button>
            </div>
          </form>
        )}

        {/* Create New User Tab */}
        {activeTab === 'create' && (
          <form onSubmit={handleCreateUser} className="p-6 space-y-4">
            {createError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
                {createError}
              </div>
            )}

            <div>
              <label className="label">Email *</label>
              <input
                type="email"
                value={newUserForm.email}
                onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                className="input"
                placeholder="user@example.com"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">First Name *</label>
                <input
                  type="text"
                  value={newUserForm.firstName}
                  onChange={(e) => setNewUserForm({ ...newUserForm, firstName: e.target.value })}
                  className="input"
                  placeholder="John"
                  required
                  minLength={2}
                />
              </div>
              <div>
                <label className="label">Last Name *</label>
                <input
                  type="text"
                  value={newUserForm.lastName}
                  onChange={(e) => setNewUserForm({ ...newUserForm, lastName: e.target.value })}
                  className="input"
                  placeholder="Doe"
                  required
                  minLength={2}
                />
              </div>
            </div>

            <div>
              <label className="label">Username *</label>
              <input
                type="text"
                value={newUserForm.username}
                onChange={(e) => setNewUserForm({ ...newUserForm, username: e.target.value })}
                className="input"
                placeholder="johndoe"
                required
                minLength={3}
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                A random password will be generated and sent to the student's email. The user will be automatically added to this bootcamp.
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary flex-1"
                disabled={createUserMutation.isPending}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
                disabled={createUserMutation.isPending}
              >
                {createUserMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                ) : (
                  'Create User'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

interface RemoveStudentModalProps {
  enrollment: Enrollment;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}

const RemoveStudentModal = ({ enrollment, onClose, onConfirm, isLoading }: RemoveStudentModalProps) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Remove Student</h2>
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
            Are you sure you want to remove this student from the bootcamp?
          </p>

          <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {enrollment.student.firstName.charAt(0)}
                {enrollment.student.lastName?.charAt(0) || ''}
              </span>
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white">
                {enrollment.student.firstName} {enrollment.student.lastName || ''}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{enrollment.student.email}</p>
            </div>
          </div>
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
              'Remove Student'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ChangeStatusModalProps {
  enrollment: Enrollment;
  onClose: () => void;
  onSubmit: (status: UpdateStatusDto['status']) => void;
}

const ChangeStatusModal = ({ enrollment, onClose, onSubmit }: ChangeStatusModalProps) => {
  const statuses: { value: UpdateStatusDto['status']; label: string; color: string; bgColor: string }[] = [
    { value: 'active', label: 'Active', color: '#15803d', bgColor: '#dcfce7' },
    { value: 'dropped', label: 'Dropped', color: '#991b1b', bgColor: '#fee2e2' },
    { value: 'completed', label: 'Completed', color: '#1e40af', bgColor: '#dbeafe' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Change Student Status</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Student:</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {enrollment.student.firstName.charAt(0)}
                  {enrollment.student.lastName?.charAt(0) || ''}
                </span>
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">
                  {enrollment.student.firstName} {enrollment.student.lastName || ''}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{enrollment.student.email}</p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Select new status:</p>
            <div className="space-y-2">
              {statuses.map((status) => (
                <button
                  key={status.value}
                  onClick={() => onSubmit(status.value)}
                  className="w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all hover:border-gray-400 dark:hover:border-gray-500"
                  style={{
                    borderColor: enrollment.status === status.value ? status.color : '#e5e7eb',
                    backgroundColor: enrollment.status === status.value ? status.bgColor : 'transparent',
                  }}
                >
                  <span className="font-bold text-gray-900 dark:text-white">{status.label}</span>
                  {enrollment.status === status.value && (
                    <span className="text-xs font-medium px-2 py-1 rounded-full" style={{ backgroundColor: status.bgColor, color: status.color }}>
                      Current
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button onClick={onClose} className="btn-secondary flex-1">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
