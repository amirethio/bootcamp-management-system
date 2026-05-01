import { Users, CheckCircle, Clock, AlertCircle, XCircle } from 'lucide-react';

interface AttendanceStatsProps {
  stats: {
    total: number;
    present: number;
    late: number;
    excused: number;
    notMarked: number;
  };
}

export const AttendanceStats = ({ stats }: AttendanceStatsProps) => {
  const marked = stats.present + stats.late + stats.excused;
  const percentage = stats.total > 0 ? Math.round((marked / stats.total) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
              Attendance Progress
            </span>
          </div>
          <span className="text-2xl font-bold text-blue-900 dark:text-blue-100">
            {percentage}%
          </span>
        </div>
        <div className="flex items-center gap-2 mb-2">
          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
        <p className="text-sm text-blue-700 dark:text-blue-300">
          <span className="font-bold">{marked}</span> of <span className="font-bold">{stats.total}</span> students marked
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
            <span className="text-xs font-medium text-green-900 dark:text-green-100">Present</span>
          </div>
          <p className="text-2xl font-bold text-green-900 dark:text-green-100">{stats.present}</p>
        </div>

        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            <span className="text-xs font-medium text-orange-900 dark:text-orange-100">Late</span>
          </div>
          <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">{stats.late}</p>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="text-xs font-medium text-blue-900 dark:text-blue-100">Excused</span>
          </div>
          <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">{stats.excused}</p>
        </div>

        <div className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <XCircle className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            <span className="text-xs font-medium text-gray-900 dark:text-gray-100">Not Marked</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.notMarked}</p>
        </div>
      </div>
    </div>
  );
};
