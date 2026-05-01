import apiClient from '../client';

export interface Enrollment {
  _id: string;
  bootcamp: string;
  student: {
    _id: string;
    firstName: string;
    lastName?: string;
    email: string;
  };
  status: 'active' | 'dropped' | 'completed';
  joinedAt: string;
  leftAt?: string | null;
}

export interface AddStudentDto {
  student: string; // User ID
}

export interface BulkAddStudentsDto {
  students: string[]; // Array of User IDs
}

export interface UpdateStatusDto {
  status: 'active' | 'dropped' | 'completed';
}

export interface BulkAddResult {
  matched: number;
  modified: number;
  upserted: number;
}

export const rosterService = {
  // Add single student to bootcamp roster
  addStudent: async (bootcampId: string, data: AddStudentDto): Promise<Enrollment> => {
    const response = await apiClient.post(`/bootcamps/${bootcampId}/students`, data);
    return response.data.data;
  },

  // Bulk add students to bootcamp roster
  bulkAddStudents: async (bootcampId: string, data: BulkAddStudentsDto): Promise<BulkAddResult> => {
    const response = await apiClient.post(`/bootcamps/${bootcampId}/students/bulk`, data);
    return response.data.data;
  },

  // List all active students in bootcamp
  listStudents: async (bootcampId: string): Promise<Enrollment[]> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/students`);
    return response.data.data;
  },

  // Get single student enrollment
  getStudent: async (bootcampId: string, studentId: string): Promise<Enrollment> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/students/${studentId}`);
    return response.data.data;
  },

  // Permanently remove student from roster
  removeStudent: async (bootcampId: string, studentId: string): Promise<void> => {
    await apiClient.delete(`/bootcamps/${bootcampId}/students/${studentId}`);
  },

  // Update student enrollment status
  updateStatus: async (
    bootcampId: string,
    studentId: string,
    data: UpdateStatusDto
  ): Promise<Enrollment> => {
    const response = await apiClient.patch(`/bootcamps/${bootcampId}/students/${studentId}`, data);
    return response.data.data;
  },

  // Get student attendance (NOT IMPLEMENTED IN BACKEND)
  getStudentAttendance: async (bootcampId: string, studentId: string): Promise<any> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/students/${studentId}/attendance`);
    return response.data.data;
  },

  // Get student submissions (NOT IMPLEMENTED IN BACKEND)
  getStudentSubmissions: async (bootcampId: string, studentId: string): Promise<any> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/students/${studentId}/submissions`);
    return response.data.data;
  },
};

