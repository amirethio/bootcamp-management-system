import apiClient from '../client';

export interface BootcampAnalytics {
  bootcamp: string;
  totalStudents: number;
  activeStudents: number;
  averageAttendance: number;
  taskCompletionRate: number;
  weeklyProgress: Array<{
    week: number;
    attendance: number;
    tasksCompleted: number;
    averageGrade: number;
  }>;
  topPerformers: Array<{
    student: {
      _id: string;
      firstName: string;
      lastName: string;
    };
    averageGrade: number;
    tasksCompleted: number;
    attendanceRate: number;
  }>;
}

export interface GroupProgress {
  group: {
    _id: string;
    name: string;
  };
  members: Array<{
    student: {
      _id: string;
      firstName: string;
      lastName: string;
    };
    tasksCompleted: number;
    averageGrade: number;
    attendanceRate: number;
  }>;
  groupAverage: number;
  completionRate: number;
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
  // Get bootcamp analytics
  getBootcampAnalytics: async (bootcampId: string): Promise<BootcampAnalytics> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/analytics`);
    return response.data.analytics || response.data;
  },

  // Get weekly progress for all groups
  getGroupProgress: async (bootcampId: string): Promise<GroupProgress[]> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/progress`);
    return response.data.progress || response.data;
  },

  // Get student performance report
  getStudentReport: async (bootcampId: string, studentId: string) => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/analytics/student/${studentId}`);
    return response.data;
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
