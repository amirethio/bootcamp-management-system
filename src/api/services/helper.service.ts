import apiClient from '../client';

export interface HelperPermissions {
  studentManagement?: boolean;
  sessions?: boolean;
  attendance?: boolean;
  content?: boolean;
  tasks?: boolean;
  groups?: boolean;
  analytics?: boolean;
}

export interface Helper {
  _id: string;
  bootcamp: string;
  user: {
    _id: string;
    firstName: string;
    lastName?: string;
    email: string;
  };
  permissions: HelperPermissions;
  createdAt: string;
  updatedAt: string;
}

export interface AddHelperDto {
  user: string; // User ID
  permissions: HelperPermissions;
}

export interface UpdateHelperDto {
  user: string; // User ID
  permissions: HelperPermissions;
}

export const helperService = {
  // Add helper to bootcamp
  addHelper: async (bootcampId: string, data: AddHelperDto): Promise<Helper> => {
    const response = await apiClient.post(`/bootcamps/${bootcampId}/instructor/helpers`, data);
    return response.data.data;
  },

  // Update helper permissions
  updateHelper: async (bootcampId: string, data: UpdateHelperDto): Promise<Helper> => {
    const response = await apiClient.put(`/bootcamps/${bootcampId}/instructor/helpers`, data);
    return response.data.data;
  },

  // Get all helpers in bootcamp
  getAllHelpers: async (bootcampId: string): Promise<Helper[]> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/instructor/helpers`);
    return response.data.helpers;
  },

  // Get single helper data
  getHelper: async (bootcampId: string, helperId: string): Promise<Helper> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/instructor/helpers/${helperId}`);
    return response.data.bootcampData;
  },

  // Delete helper from bootcamp
  deleteHelper: async (bootcampId: string, helperId: string): Promise<void> => {
    await apiClient.delete(`/bootcamps/${bootcampId}/instructor/helpers/${helperId}`);
  },
};
