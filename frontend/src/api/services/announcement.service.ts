import apiClient from '../client';
import { Announcement } from '@/types';

export const announcementService = {
  getAll: async (bootcampId: string) => {
    const response = await apiClient.get<Announcement[]>(`/bootcamps/${bootcampId}/announcements`);
    return response.data;
  },

  getById: async (bootcampId: string, announcementId: string) => {
    const response = await apiClient.get<Announcement>(`/bootcamps/${bootcampId}/announcements/${announcementId}`);
    return response.data;
  },

  create: async (bootcampId: string, data: Partial<Announcement>) => {
    const response = await apiClient.post<Announcement>(`/bootcamps/${bootcampId}/announcements`, data);
    return response.data;
  },

  update: async (bootcampId: string, announcementId: string, data: Partial<Announcement>) => {
    const response = await apiClient.put<Announcement>(`/bootcamps/${bootcampId}/announcements/${announcementId}`, data);
    return response.data;
  },

  delete: async (bootcampId: string, announcementId: string) => {
    await apiClient.delete(`/bootcamps/${bootcampId}/announcements/${announcementId}`);
  },
};
