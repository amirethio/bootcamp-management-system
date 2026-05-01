import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { bootcampService } from '@/api/services/bootcamp.service';
import myBootcampsService from '@/api/services/myBootcamps.service';
import { rosterService } from '@/api/services/roster.service';
import { useAuthStore } from '@/store/authStore';
import { SessionsComponent } from '@/components/bootcamp/SessionsComponent';
import { TasksComponent } from '@/components/bootcamp/TasksComponent';
import { GroupsComponent } from '@/components/bootcamp/GroupsComponent';
import { AnalyticsAndFeedback } from '@/components/bootcamp/AnalyticsAndFeedback';
import { RosterManagement } from '@/components/bootcamp/RosterManagement';
import { ResourceLibrary } from '@/components/bootcamp/ResourceLibrary';
import { HelperManagement } from '@/components/bootcamp/HelperManagement';
import { GroupProgressTracking } from '@/components/bootcamp/GroupProgressTracking';
import { StudentProgressView } from '@/components/bootcamp/StudentProgressView';
import { AdminBootcampOverview } from '@/components/bootcamp/AdminBootcampOverview';
import { PermissionRequestsComponent } from '@/components/bootcamp/PermissionRequestsComponent';
import { Bootcamp } from '@/types';
import {
  ArrowLeft,
  Users,
  Calendar,
  CheckSquare,
  UsersRound,
  FileText,
  Loader2,
  BarChart3,
  Shield,
  Award,
  UserCheck,
  FolderOpen,
  UserCog,
  TrendingUp,
  ClipboardCheck,
} from 'lucide-react';

type TabType = 'overview' | 'roster' | 'sessions' | 'tasks' | 'resources' | 'helpers' | 'groups' | 'progress' | 'analytics-feedback' | 'permissions';

const BootcampDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user, viewMode } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const isAdminView = user?.role === 'Admin' && viewMode === 'Admin';

  // Fetch bootcamp data
  const { data: bootcamp, isLoading } = useQuery({
    queryKey: ['bootcamp', id],
    queryFn: () => {
      if (isAdminView) {
        return bootcampService.getById(id!); // Admin endpoint: /admin/bootcamps/:id
      } else {
        return bootcampService.getByIdForUser(id!); // User endpoint: /bootcamps/:id
      }
    },
    enabled: !!id,
  });

  // Fetch user's role and permissions for non-admin users
  const { data: userRole, isLoading: roleLoading } = useQuery({
    queryKey: ['my-bootcamp-role', id],
    queryFn: () => myBootcampsService.getMyBootcampRole(id!),
    enabled: !!id && !isAdminView,
  });

  const { data: rosterData } = useQuery({
    queryKey: ['roster', id],
    queryFn: () => rosterService.listStudents(id!),
    enabled: !!id && !isAdminView,
  });

  if (isLoading || roleLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700" />
      </div>
    );
  }

  if (!bootcamp) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Bootcamp not found</p>
        <Link to="/" className="btn-primary mt-4 inline-flex">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  // For admin view, show comprehensive overview without tabs
  if (isAdminView) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link
            to="/bootcamps"
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold text-gray-900">{bootcamp.name}</h1>
              {bootcamp.isActive ? (
                <span className="badge-active">ACTIVE</span>
              ) : (
                <span className="badge-inactive">INACTIVE</span>
              )}
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border bg-red-100 text-red-800 border-red-200">
                <Shield className="w-4 h-4" />
                Admin
              </span>
            </div>
          </div>
        </div>

        <AdminBootcampOverview bootcamp={bootcamp} />
      </div>
    );
  }

  // For non-admin users, use their role and permissions
  const role = userRole?.role || 'student';
  const userPermissions = userRole?.permissions || {};
  const isLeadInstructor = role === 'lead_instructor';
  const isHelper = role === 'helper';
  const isStudent = role === 'student';

  // Define tabs based on role and permissions
  const tabs = [
    { id: 'overview' as TabType, label: 'Overview', icon: FileText, show: true },
    {
      id: 'roster' as TabType,
      label: 'Roster',
      icon: UserCheck,
      show: isLeadInstructor || (isHelper && userPermissions.studentManagement)
    },
    {
      id: 'sessions' as TabType,
      label: 'Sessions',
      icon: Calendar,
      show: isLeadInstructor || (isHelper && userPermissions.sessions) || isStudent
    },
    {
      id: 'tasks' as TabType,
      label: 'Tasks',
      icon: CheckSquare,
      show: isLeadInstructor || (isHelper && userPermissions.tasks) || isStudent
    },
    {
      id: 'resources' as TabType,
      label: 'Resources',
      icon: FolderOpen,
      show: isLeadInstructor || (isHelper && userPermissions.content) || isStudent
    },
    {
      id: 'helpers' as TabType,
      label: 'Helpers',
      icon: UserCog,
      show: isLeadInstructor
    },
    {
      id: 'groups' as TabType,
      label: 'Groups',
      icon: UsersRound,
      show: isLeadInstructor || (isHelper && userPermissions.groups) || isStudent
    },
    {
      id: 'progress' as TabType,
      label: 'Progress',
      icon: TrendingUp,
      show: true // All users can view progress
    },
    {
      id: 'permissions' as TabType,
      label: 'Permissions',
      icon: ClipboardCheck,
      show: true // Available to all users
    },
    {
      id: 'analytics-feedback' as TabType,
      label: 'Analytics',
      icon: BarChart3,
      show: isLeadInstructor || (isHelper && userPermissions.analytics)
    },
  ].filter(tab => tab.show);

  const getRoleIcon = () => {
    if (isLeadInstructor) return <Award className="w-4 h-4" />;
    if (isHelper) return <UserCog className="w-4 h-4" />;
    return <Users className="w-4 h-4" />;
  };

  const getRoleBadgeColor = () => {
    if (isLeadInstructor) return 'bg-purple-100 text-purple-800 border-purple-200';
    if (isHelper) return 'bg-blue-100 text-blue-800 border-blue-200';
    return 'bg-green-100 text-green-800 border-green-200';
  };

  const getRoleLabel = () => {
    if (isLeadInstructor) return 'Lead Instructor';
    if (isHelper) return 'Helper';
    return 'Student';
  };

  // Permission checks for tab content
  const canManageStudents = isLeadInstructor || (isHelper && userPermissions.studentManagement);
  const canManageSessions = isLeadInstructor || (isHelper && userPermissions.sessions);
  const canManageTasks = isLeadInstructor || (isHelper && userPermissions.tasks);
  const canManageContent = isLeadInstructor || (isHelper && userPermissions.content);
  const canManageGroups = isLeadInstructor || (isHelper && userPermissions.groups);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold text-gray-900">{bootcamp.name}</h1>
            {bootcamp.isActive ? (
              <span className="badge-active">ACTIVE</span>
            ) : (
              <span className="badge-inactive">INACTIVE</span>
            )}
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border ${getRoleBadgeColor()}`}>
              {getRoleIcon()}
              {getRoleLabel()}
            </span>
          </div>
          <p className="text-gray-600 mt-2 text-base">{bootcamp.description}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <div className="flex gap-1 overflow-x-auto px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-gray-800 text-gray-700 font-semibold'
                      : 'border-transparent text-gray-600 hover:text-gray-900 font-medium'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-6 min-h-[400px]">
          {activeTab === 'overview' && <OverviewTab bootcamp={bootcamp} studentCount={rosterData?.filter(e => e.status === 'active').length || 0} enrolledStudents={rosterData || []} />}
          {activeTab === 'roster' && <RosterManagement bootcampId={bootcamp._id} canManage={canManageStudents || false} />}
          {activeTab === 'sessions' && <SessionsComponent bootcampId={bootcamp._id} canManage={canManageSessions || false} />}
          {activeTab === 'tasks' && <TasksComponent bootcampId={bootcamp._id} canManage={canManageTasks || false} />}
          {activeTab === 'resources' && <ResourceLibrary bootcampId={bootcamp._id} canManage={canManageContent || false} />}
          {activeTab === 'helpers' && <HelperManagement bootcampId={bootcamp._id} canManage={isLeadInstructor || false} />}
          {activeTab === 'groups' && <GroupsComponent bootcampId={bootcamp._id} canManage={canManageGroups || false} />}
          {activeTab === 'progress' && (
            isStudent ? (
              <StudentProgressView bootcampId={bootcamp._id} />
            ) : (
              <GroupProgressTracking bootcampId={bootcamp._id} canManage={canManageGroups || false} />
            )
          )}
          {activeTab === 'permissions' && <PermissionRequestsComponent bootcampId={bootcamp._id} isInstructor={isLeadInstructor || isHelper} />}
          {activeTab === 'analytics-feedback' && <AnalyticsAndFeedback bootcampId={bootcamp._id} isInstructor={isLeadInstructor || isHelper} />}
        </div>
      </div>
    </div>
  );
};

const OverviewTab = ({ bootcamp, studentCount, enrolledStudents }: { bootcamp: Bootcamp; studentCount: number; enrolledStudents: any[] }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
          <p className="text-sm text-gray-500 uppercase tracking-wide">Active Students</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{studentCount}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
          <p className="text-sm text-gray-500 uppercase tracking-wide">Total Sessions</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{bootcamp.sessions?.length || 0}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
          <p className="text-sm text-gray-500 uppercase tracking-wide">Total Tasks</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{bootcamp.tasks?.length || 0}</p>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Enrolled Students</h3>
        {enrolledStudents.length > 0 ? (
          <div className="space-y-2">
            {enrolledStudents.map((enrollment) => (
              <div
                key={enrollment._id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {enrollment.student.firstName.charAt(0)}
                      {enrollment.student.lastName?.charAt(0) || ''}
                    </span>
                  </div>
                  <div>
                    <p className="text-gray-900 font-medium">
                      {enrollment.student.firstName} {enrollment.student.lastName || ''}
                    </p>
                    <p className="text-sm text-gray-500">{enrollment.student.email}</p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                    enrollment.status === 'active'
                      ? 'bg-green-100 text-green-700'
                      : enrollment.status === 'dropped'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {enrollment.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="font-medium">No students enrolled yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BootcampDetail;
