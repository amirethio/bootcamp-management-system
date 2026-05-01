import apiClient from '../client';
import { Task, Submission } from '@/types';

export const taskService = {
  getAll: async (bootcampId: string) => {
    const response = await apiClient.get<{ tasks: Task[] }>(`/bootcamps/${bootcampId}/tasks`);
    return response.data.tasks || [];
  },

  getById: async (bootcampId: string, taskId: string) => {
    const response = await apiClient.get<{ task: Task }>(`/bootcamps/${bootcampId}/tasks/${taskId}`);
    return response.data.task;
  },

  create: async (bootcampId: string, data: Partial<Task>) => {
    const response = await apiClient.post<{ message: string; task: Task }>(`/bootcamps/${bootcampId}/tasks`, data);
    return response.data.task;
  },

  update: async (bootcampId: string, taskId: string, data: Partial<Task>) => {
    const response = await apiClient.put<{ message: string; task: Task }>(`/bootcamps/${bootcampId}/tasks/${taskId}`, data);
    return response.data.task;
  },

  delete: async (bootcampId: string, taskId: string) => {
    await apiClient.delete(`/bootcamps/${bootcampId}/tasks/${taskId}`);
  },

  getSubmissions: async (bootcampId: string, taskId: string) => {
    const response = await apiClient.get<{ message: string; submission: Submission[] }>(`/bootcamps/${bootcampId}/tasks/${taskId}/submissions`);
    return response.data.submission || [];
  },

  getSubmissionStats: async (bootcampId: string, taskId: string) => {
    const response = await apiClient.get<{
      message: string;
      stats: {
        total: number;
        graded: number;
        pending: number;
        returned: number;
      }
    }>(`/bootcamps/${bootcampId}/tasks/${taskId}/stats`);
    return response.data.stats;
  },

  submitTask: async (bootcampId: string, taskId: string, data: { content: string; fileUrl?: string }) => {
    const response = await apiClient.post<{ data: Submission }>(`/bootcamps/${bootcampId}/tasks/${taskId}/submit`, data);
    return response.data.data;
  },

  gradeSubmission: async (bootcampId: string, taskId: string, submissionId: string, data: { grade: number; feedback?: string }) => {
    const response = await apiClient.put<{ data: Submission }>(`/bootcamps/${bootcampId}/tasks/${taskId}/submissions/${submissionId}/grade`, data);
    return response.data.data;
  },
};
