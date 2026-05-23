import apiClient from '../client';

export interface GroupProgress {
  _id: string;
  group: string;
  bootcamp: string;
  title: string;
  description: string;
  link: string;
  submittedBy: {
    _id: string;
    firstName: string;
    lastName?: string;
    email: string;
  };
  weekNumber: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProgressDto {
  title: string;
  description: string;
  link: string;
}

export interface UpdateProgressDto {
  title?: string;
  description?: string;
  link?: string;
}

export const groupProgressService = {
  // Create progress for a group
  createProgress: async (bootcampId: string, groupId: string, data: CreateProgressDto): Promise<GroupProgress> => {
    const response = await apiClient.post(`/bootcamps/${bootcampId}/progress/${groupId}`, data);
    return response.data.progress;
  },

  // Get all progress for a group (backend route bug: expects progressId but doesn't use it)
  getGroupProgress: async (bootcampId: string, groupId: string): Promise<GroupProgress[]> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/progress/${groupId}/dummy`);
    return response.data.data;
  },

  // Update progress detail
  updateProgress: async (
    bootcampId: string,
    groupId: string,
    progressId: string,
    data: UpdateProgressDto
  ): Promise<GroupProgress> => {
    const response = await apiClient.put(`/bootcamps/${bootcampId}/progress/${groupId}/${progressId}`, data);
    return response.data.data;
  },

  // Get all weekly submissions for a bootcamp (optionally filtered by week)
  getAllWeekProgress: async (bootcampId: string, week?: number): Promise<GroupProgress[]> => {
    const params = week ? { week } : {};
    const response = await apiClient.get(`/bootcamps/${bootcampId}/progress/groups`, { params });
    return response.data.data;
  },

  // Get groups that haven't submitted for a specific week
  getMissingGroups: async (bootcampId: string, weekNumber: number): Promise<any[]> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/progress/${weekNumber}/missing`);
    return response.data.data;
  },
};
