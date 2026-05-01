import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/api/services/analytics.service';
import { TrendingUp, Users, CheckCircle, Award, Loader2, BarChart3, UserCheck } from 'lucide-react';

interface AnalyticsDashboardProps {
  bootcampId: string;
}

export const AnalyticsDashboard = ({ bootcampId }: AnalyticsDashboardProps) => {
  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['analytics-overview', bootcampId],
    queryFn: () => analyticsService.getOverview(bootcampId),
  });

  const { data: taskCompletion, isLoading: taskLoading } = useQuery({
    queryKey: ['analytics-tasks', bootcampId],
    queryFn: () => analyticsService.getTaskCompletion(bootcampId),
  });

  const { data: attendanceTrend, isLoading: attendanceLoading } = useQuery({
    queryKey: ['analytics-attendance', bootcampId],
    queryFn: () => analyticsService.getAttendanceTrend(bootcampId),
  });

  const { data: studentPerformance, isLoading: performanceLoading } = useQuery({
    queryKey: ['analytics-students', bootcampId],
    queryFn: () => analyticsService.getStudentPerformance(bootcampId),
  });

  const isLoading = overviewLoading || taskLoading || attendanceLoading || performanceLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  // Calculate average attendance rate from trend data
  const avgAttendanceRate = attendanceTrend && attendanceTrend.length > 0
    ? (attendanceTrend.reduce((sum, t) => sum + (t.present / t.total), 0) / attendanceTrend.length * 100).toFixed(1)
    : '0';

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Total Students</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{overview?.total || 0}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Active Students</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{overview?.active || 0}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Avg Attendance</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{avgAttendanceRate}%</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Task Completion</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {taskCompletion ? (taskCompletion.completionRate * 100).toFixed(1) : 0}%
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Enrollment Status Breakdown */}
      {overview && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Enrollment Status
            </h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                <p className="text-sm font-semibold text-green-700 dark:text-green-400">Active</p>
                <p className="text-2xl font-bold text-green-900 dark:text-green-300 mt-1">{overview.active}</p>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
                <p className="text-sm font-semibold text-red-700 dark:text-red-400">Dropped</p>
                <p className="text-2xl font-bold text-red-900 dark:text-red-300 mt-1">{overview.dropped || 0}</p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">Completed</p>
                <p className="text-2xl font-bold text-blue-900 dark:text-blue-300 mt-1">{overview.completed || 0}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Task Completion Details */}
      {taskCompletion && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              Task Completion Details
            </h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Tasks</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{taskCompletion.totalTasks}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Expected Submissions</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{taskCompletion.expectedSubmissions}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Actual Submissions</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{taskCompletion.actualSubmissions}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Completion Rate</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {(taskCompletion.completionRate * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Performance */}
      {studentPerformance && studentPerformance.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              Student Performance Overview
            </h2>
          </div>
          <div className="p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Showing performance metrics for {studentPerformance.length} students
            </p>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Average Attendance Rate:</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {(studentPerformance.reduce((sum, s) => sum + s.attendanceRate, 0) / studentPerformance.length * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Average Task Completion:</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {(studentPerformance.reduce((sum, s) => sum + s.taskCompletionRate, 0) / studentPerformance.length * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
