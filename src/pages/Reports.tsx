import { useState } from 'react';
import { FileText, Download, Filter, Users, BookOpen, Award } from 'lucide-react';

const Reports = () => {
  const [dateRange, setDateRange] = useState('last30days');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">View and download system reports</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export All
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="label">Date Range</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="input"
            >
              <option value="last7days">Last 7 Days</option>
              <option value="last30days">Last 30 Days</option>
              <option value="last3months">Last 3 Months</option>
              <option value="last6months">Last 6 Months</option>
              <option value="lastyear">Last Year</option>
            </select>
          </div>
          <div className="flex items-end">
            <button className="btn-secondary flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Activity Report */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">User Activity</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Active users and engagement</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Active Users</span>
              <span className="font-bold text-gray-900 dark:text-white">--</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">New Registrations</span>
              <span className="font-bold text-gray-900 dark:text-white">--</span>
            </div>
          </div>
          <button className="btn-secondary w-full mt-4 flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            Download Report
          </button>
        </div>

        {/* Bootcamp Performance */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Bootcamp Performance</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Completion and success rates</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Active Bootcamps</span>
              <span className="font-bold text-gray-900 dark:text-white">--</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</span>
              <span className="font-bold text-gray-900 dark:text-white">--</span>
            </div>
          </div>
          <button className="btn-secondary w-full mt-4 flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            Download Report
          </button>
        </div>

        {/* Task Submissions */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Task Submissions</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Submission and grading stats</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Submissions</span>
              <span className="font-bold text-gray-900 dark:text-white">--</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Pending Grading</span>
              <span className="font-bold text-gray-900 dark:text-white">--</span>
            </div>
          </div>
          <button className="btn-secondary w-full mt-4 flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            Download Report
          </button>
        </div>

        {/* Student Progress */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Student Progress</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Overall student performance</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Average Grade</span>
              <span className="font-bold text-gray-900 dark:text-white">--</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Students At Risk</span>
              <span className="font-bold text-gray-900 dark:text-white">--</span>
            </div>
          </div>
          <button className="btn-secondary w-full mt-4 flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            Download Report
          </button>
        </div>
      </div>

      {/* Note */}
      <div className="bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg p-4">
        <p className="text-sm text-gray-800 dark:text-gray-300">
          <strong>Note:</strong> Detailed analytics data will be populated based on available backend endpoints.
          Currently showing placeholder values.
        </p>
      </div>
    </div>
  );
};

export default Reports;
