import apiClient from '../client';

export interface OverviewStats {
  total: number;
  active: number;
  dropped: number;
  completed: number;
}

export interface AttendanceTrend {
  _id: string;
  present: number;
  total: number;
}

export interface TaskCompletion {
  totalStudents: number;
  totalTasks: number;
  expectedSubmissions: number;
  actualSubmissions: number;
  completionRate: number;
}

export interface StudentPerformance {
  student: string;
  attendanceRate: number;
  taskCompletionRate: number;
}

export const analyticsService = {
  // Get enrollment overview stats
  getOverview: async (bootcampId: string): Promise<OverviewStats> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/analytics/overview`);
    return response.data.data;
  },

  // Get attendance trend analytics
  getAttendanceTrend: async (bootcampId: string): Promise<AttendanceTrend[]> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/analytics/attendance`);
    return response.data.data;
  },

  // Get task completion analytics
  getTaskCompletion: async (bootcampId: string): Promise<TaskCompletion> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/analytics/tasks`);
    return response.data.data;
  },

  // Get student performance analytics
  getStudentPerformance: async (bootcampId: string): Promise<StudentPerformance[]> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/analytics/students`);
    return response.data.data;
  },
};
