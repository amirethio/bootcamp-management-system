import apiClient from '../client';

export interface PermissionRequest {
  _id: string;
  session: {
    _id: string;
    title: string;
    startTime: string;
    endTime: string;
  };
  student: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  bootcamp: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  reviewedBy?: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
}

export const attendancePermissionService = {
  // Request permission for a session
  requestPermission: async (sessionId: string, reason: string): Promise<PermissionRequest> => {
    const response = await apiClient.post<{ message: string; request: PermissionRequest }>(
      `/sessions/${sessionId}/attendance/permission-request`,
      { reason }
    );
    return response.data.request;
  },

  // Get my permission requests
  getMyRequests: async (): Promise<PermissionRequest[]> => {
    // This would need a dedicated endpoint, for now we'll use bootcamp-specific
    const response = await apiClient.get<{ message: string; requests: PermissionRequest[] }>(
      '/student/attendance/permission-requests'
    );
    return response.data.requests;
  },

  // Get permission requests for a bootcamp (instructors)
  getBootcampRequests: async (
    bootcampId: string,
    status?: 'Pending' | 'Approved' | 'Rejected'
  ): Promise<PermissionRequest[]> => {
    const params = status ? `?status=${status}` : '';
    const response = await apiClient.get<{ message: string; requests: PermissionRequest[] }>(
      `/bootcamps/${bootcampId}/attendance/permission-requests${params}`
    );
    return response.data.requests;
  },

  // Review permission request
  reviewRequest: async (
    requestId: string,
    action: 'approve' | 'reject',
    note?: string
  ): Promise<PermissionRequest> => {
    const response = await apiClient.post<{ message: string; request: PermissionRequest }>(
      `/attendance/permission-requests/${requestId}/review`,
      { action, note }
    );
    return response.data.request;
  },
};
