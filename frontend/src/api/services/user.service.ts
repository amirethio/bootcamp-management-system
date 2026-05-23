import apiClient from '../client';

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  role: 'Admin' | 'Student';
  divisions: string[];
  status: 'Active' | 'Suspended' | 'Graduated';
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDto {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  role: 'Admin' | 'Student';
  divisions: string[];
  status: 'Active' | 'Suspended' | 'Graduated';
}

export interface CreateUserByInstructorDto {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  bootcampId: string;
}

export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  password?: string;
  role?: 'Admin' | 'Student';
  divisions?: string[];
  status?: 'Active' | 'Suspended' | 'Graduated';
}

export interface UserListParams {
  role?: string;
  division?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface UserListResponse {
  data: User[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const userService = {
  // Create a new user (admin only)
  createUser: async (data: CreateUserDto): Promise<User> => {
    const response = await apiClient.post('/admin/users', data);
    return response.data.data;
  },

  // Create a new student user (accessible by instructors)
  createUserByInstructor: async (data: CreateUserByInstructorDto): Promise<User> => {
    const response = await apiClient.post('/users/create', data);
    return response.data.data;
  },

  // List all users with filters
  listUsers: async (params?: UserListParams): Promise<UserListResponse> => {
    const response = await apiClient.get('/users', { params });
    return {
      data: response.data.data,
      pagination: response.data.pagination,
    };
  },

  // Get user by ID
  getUserById: async (id: string): Promise<User> => {
    const response = await apiClient.get(`/admin/users/${id}`);
    return response.data.data;
  },

  // Update user
  updateUser: async (id: string, data: UpdateUserDto): Promise<User> => {
    const response = await apiClient.patch(`/admin/users/${id}`, data);
    return response.data.data;
  },

  // Delete user
  deleteUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/users/${id}`);
  },

  // Update user status
  updateStatus: async (id: string, status: 'Active' | 'Suspended' | 'Graduated'): Promise<User> => {
    const response = await apiClient.patch(`/admin/users/${id}/status`, { status });
    return response.data.data;
  },
};
