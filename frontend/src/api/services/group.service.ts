import apiClient from '../client';
import { Group } from '@/types';

export interface GroupMember {
  _id: string;
  group: string;
  bootcamp: string;
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface GroupDetails {
  group: Group;
  members: GroupMember[];
}

export const groupService = {
  getAll: async (bootcampId: string): Promise<Group[]> => {
    const response = await apiClient.get<{ success: boolean; data: Group[] }>(`/bootcamps/${bootcampId}/groups`);
    return response.data.data;
  },

  getById: async (bootcampId: string, groupId: string): Promise<GroupDetails> => {
    const response = await apiClient.get<{ success: boolean; data: GroupDetails }>(`/bootcamps/${bootcampId}/groups/${groupId}`);
    return response.data.data;
  },

  create: async (bootcampId: string, data: { name: string; description?: string; members?: string[] }): Promise<Group> => {
    const response = await apiClient.post<{ success: boolean; data: Group; message: string }>(`/bootcamps/${bootcampId}/groups`, data);
    return response.data.data;
  },

  update: async (bootcampId: string, groupId: string, data: { name?: string; description?: string }): Promise<Group> => {
    const response = await apiClient.put<{ success: boolean; data: Group; message: string }>(`/bootcamps/${bootcampId}/groups/${groupId}`, data);
    return response.data.data;
  },

  delete: async (bootcampId: string, groupId: string): Promise<void> => {
    await apiClient.delete(`/bootcamps/${bootcampId}/groups/${groupId}`);
  },

  addMembers: async (bootcampId: string, groupId: string, members: string[]): Promise<void> => {
    await apiClient.post(`/bootcamps/${bootcampId}/groups/${groupId}/members`, { members });
  },

  removeMember: async (bootcampId: string, groupId: string, studentId: string): Promise<void> => {
    await apiClient.delete(`/bootcamps/${bootcampId}/groups/${groupId}/members/${studentId}`);
  },

  getMyGroup: async (bootcampId: string): Promise<Group> => {
    const response = await apiClient.get<{ success: boolean; data: { group: Group; bootcamp: string } }>(`/bootcamps/${bootcampId}/groups/me`);
    return response.data.data.group;
  },

  getAvailableStudents: async (bootcampId: string): Promise<any[]> => {
    const response = await apiClient.get<{ success: boolean; data: any[] }>(`/bootcamps/${bootcampId}/groups/available-students`);
    return response.data.data;
  },
};
