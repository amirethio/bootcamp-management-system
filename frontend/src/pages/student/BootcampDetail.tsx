import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { bootcampService } from '@/api/services/bootcamp.service';
import myBootcampsService from '@/api/services/myBootcamps.service';
import { rosterService } from '@/api/services/roster.service';
import { SessionsComponent } from '@/components/bootcamp/SessionsComponent';
import { TasksComponent } from '@/components/bootcamp/TasksComponent';
import { GroupsComponent } from '@/components/bootcamp/GroupsComponent';
import { AnalyticsDashboard } from '@/components/bootcamp/AnalyticsDashboard';
import { RosterManagement } from '@/components/bootcamp/RosterManagement';
import { ResourceLibrary } from '@/components/bootcamp/ResourceLibrary';
import { HelperManagement } from '@/components/bootcamp/HelperManagement';
import { GroupProgressTracking } from '@/components/bootcamp/GroupProgressTracking';
import { StudentProgressView } from '@/components/bootcamp/StudentProgressView';
import {
  ArrowLeft,
  Calendar,
  CheckSquare,
  UsersRound,
  FileText,
  Loader2,
  BarChart3,
  Award,
  UserCheck,
  FolderOpen,
  UserCog,
  TrendingUp,
} from 'lucide-react';

type TabType = 'overview' | 'roster' | 'sessions' | 'tasks' | 'resources' | 'helpers' | 'groups' | 'progress' | 'analytics';

const StudentBootcampDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const { data: bootcamp, isLoading } = useQuery({
    queryKey: ['bootcamp', id],
    queryFn: () => bootcampService.getByIdForUser(id!),
    enabled: !!id,
  });

  const { data: userRole, isLoading: roleLoading } = useQuery({
    queryKey: ['my-bootcamp-role', id],
    queryFn: () => myBootcampsService.getMyBootcampRole(id!),
    enabled: !!id,
  });

  const { data: rosterData } = useQuery({
    queryKey: ['roster', id],
    queryFn: () => rosterService.listStudents(id!),
    enabled: !!id,
  });

  if (isLoading || roleLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  if (!bootcamp) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400">Bootcamp not found</p>
        <Link to="/" className="btn-primary mt-4 inline-flex">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const role = userRole?.role || 'student';
  const userPermissions = userRole?.permissions || {};
  const isLeadInstructor = role === 'lead_instructor';
  const isHelper = role === 'helper';
  const isStudent = role === 'student';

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
      id: 'analytics' as TabType,
      label: 'Analytics',
      icon: BarChart3,
      show: isLeadInstructor || (isHelper && userPermissions.analytics)
    },
  ].filter(tab => tab.show);

  const getRoleIcon = () => {
    if (isLeadInstructor) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-gray-800 dark:bg-gray-700 text-white border border-gray-900 dark:border-gray-600">
          <Award className="w-4 h-4" />
          Lead Instructor
        </span>
      );
    }
    if (isHelper) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-gray-600 dark:bg-gray-600 text-white border border-gray-700 dark:border-gray-500">
          <UserCog className="w-4 h-4" />
          Helper
        </span>
      );
    }
    return null;
  };

  const canManageRoster = isLeadInstructor || (isHelper && !!userPermissions.studentManagement);
  const canManageSessions = isLeadInstructor || (isHelper && !!userPermissions.sessions);
  const canManageTasks = isLeadInstructor || (isHelper && !!userPermissions.tasks);
  const canManageContent = isLeadInstructor || (isHelper && !!userPermissions.content);
  const canManageGroups = isLeadInstructor || (isHelper && !!userPermissions.groups);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About This Bootcamp</h2>
              <p className="text-gray-700 dark:text-gray-300 mb-6">{bootcamp.description}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {bootcamp.leadInstructor && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Lead Instructor</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-sm">
                          {typeof bootcamp.leadInstructor === 'object'
                            ? `${bootcamp.leadInstructor.firstName.charAt(0)}${bootcamp.leadInstructor.lastName?.charAt(0) || ''}`
                            : 'IN'}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {typeof bootcamp.leadInstructor === 'object'
                            ? `${bootcamp.leadInstructor.firstName} ${bootcamp.leadInstructor.lastName || ''}`
                            : 'Instructor'}
                        </p>
                        {typeof bootcamp.leadInstructor === 'object' && bootcamp.leadInstructor.email && (
                          <p className="text-sm text-gray-500 dark:text-gray-400">{bootcamp.leadInstructor.email}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {bootcamp.division && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Division</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{bootcamp.division}</p>
                  </div>
                )}
              </div>

              {(bootcamp.startDate || bootcamp.endDate) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {bootcamp.startDate && (
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Start Date</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {new Date(bootcamp.startDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  )}

                  {bootcamp.endDate && (
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">End Date</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {new Date(bootcamp.endDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">Students</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                    {rosterData?.length || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">Sessions</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                    {bootcamp.sessions?.length || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">Status</p>
                  <div className="mt-1">
                    {bootcamp.isActive ? (
                      <span className="badge-active">ACTIVE</span>
                    ) : (
                      <span className="badge-inactive">INACTIVE</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'roster':
        return <RosterManagement bootcampId={id!} canManage={canManageRoster} />;
      case 'sessions':
        return <SessionsComponent bootcampId={id!} canManage={canManageSessions} />;
      case 'tasks':
        return <TasksComponent bootcampId={id!} canManage={canManageTasks} />;
      case 'resources':
        return <ResourceLibrary bootcampId={id!} canManage={canManageContent} />;
      case 'helpers':
        return <HelperManagement bootcampId={id!} canManage={isLeadInstructor} />;
      case 'groups':
        return <GroupsComponent bootcampId={id!} canManage={canManageGroups} />;
      case 'progress':
        // Students see their own group's progress, instructors/helpers see all groups
        if (isStudent) {
          return <StudentProgressView bootcampId={id!} />;
        }
        return <GroupProgressTracking bootcampId={id!} canManage={canManageGroups} />;
      case 'analytics':
        return <AnalyticsDashboard bootcampId={id!} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{bootcamp.name}</h1>
            {bootcamp.isActive ? (
              <span className="badge-active">ACTIVE</span>
            ) : (
              <span className="badge-inactive">INACTIVE</span>
            )}
            {getRoleIcon()}
          </div>
          {bootcamp.description && (
            <p className="text-gray-600 dark:text-gray-400 mt-2">{bootcamp.description}</p>
          )}
        </div>
      </div>

      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-2 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-gray-800 dark:border-gray-300 text-gray-900 dark:text-white'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div>{renderTabContent()}</div>
    </div>
  );
};

export default StudentBootcampDetail;
