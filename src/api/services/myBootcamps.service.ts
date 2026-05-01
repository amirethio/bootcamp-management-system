import apiClient from '../client';

export interface BootcampRole {
  role: 'lead_instructor' | 'helper' | 'student';
  permissions?: {
    studentManagement?: boolean;
    sessions?: boolean;
    attendance?: boolean;
    content?: boolean;
    tasks?: boolean;
    groups?: boolean;
    analytics?: boolean;
  };
  enrollmentStatus?: 'active' | 'dropped' | 'completed';
}

export interface MyBootcamp {
  _id: string;
  name: string;
  description: string;
  division_id: {
    _id: string;
    name: string;
  };
  startDate: string;
  endDate?: string;
  isActive: boolean;
  leadInstructor: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  role: 'lead_instructor' | 'helper' | 'student';
  permissions: {
    studentManagement?: boolean;
    sessions?: boolean;
    attendance?: boolean;
    content?: boolean;
    tasks?: boolean;
    groups?: boolean;
    analytics?: boolean;
  };
  enrollmentStatus?: 'active' | 'dropped' | 'completed';
  studentCount: number;
  sessions: Array<{
    _id: string;
    title: string;
    startTime: string;
    endTime: string;
    status: string;
  }>;
}

const myBootcampsService = {
  /**
   * Get all bootcamps for the current user
   * Returns bootcamps where user is lead instructor, helper, or student
   */
  getMyBootcamps: async (): Promise<MyBootcamp[]> => {
    const response = await apiClient.get('/bootcamps');
    console.log(response);

    return response.data.data;
  },

  /**
   * Get user's role and permissions for a specific bootcamp
   */
  getMyBootcampRole: async (bootcampId: string): Promise<BootcampRole> => {
    const response = await apiClient.get(`/bootcamps/${bootcampId}/role`);
    return response.data.data;
  },
};

export default myBootcampsService;
