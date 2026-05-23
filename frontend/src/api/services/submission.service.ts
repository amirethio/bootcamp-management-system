import apiClient from '../client';

export interface Submission {
  _id: string;
  task: {
    _id: string;
    title: string;
    submissionType: 'File' | 'Link' | 'Both';
  };
  student: string;
  fileUrl?: string;
  githubLink?: string;
  status: 'Pending' | 'Graded';
  score?: number;
  instructorFeedback?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  submissionType: 'File' | 'Link' | 'Both';
  deadline: string;
  bootcamp: {
    _id: string;
    name: string;
  };
  instructor: {
    _id: string;
    firstName: string;
    lastName?: string;
    email: string;
  };
  createdAt: string;
}

export interface SubmitTaskDto {
  githubLink?: string;
  file?: File;
}

export interface UpdateSubmissionDto {
  githubLink?: string;
  file?: File;
}

export const submissionService = {
  // Get all assigned tasks for student
  getAssignedTasks: async (): Promise<Task[]> => {
    const response = await apiClient.get('/student/tasks');
    return response.data.tasks || [];
  },

  // Get task detail
  getTaskDetail: async (taskId: string): Promise<Task> => {
    const response = await apiClient.get(`/student/tasks/${taskId}`);
    return response.data.task;
  },

  // Submit a task
  submitTask: async (taskId: string, data: SubmitTaskDto): Promise<Submission> => {
    const formData = new FormData();

    if (data.githubLink) {
      formData.append('githubLink', data.githubLink);
    }

    if (data.file) {
      formData.append('file', data.file);
    }

    const response = await apiClient.post(`/student/tasks/${taskId}/submit`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.submission;
  },

  // Get all personal submissions
  getPersonalSubmissions: async (): Promise<Submission[]> => {
    const response = await apiClient.get('/student/submissions');
    return response.data.submissions || [];
  },

  // Get submission grade
  getSubmissionGrade: async (submissionId: string): Promise<Submission> => {
    const response = await apiClient.get(`/student/submissions/${submissionId}`);
    return response.data.submission;
  },

  // Update submission (resubmit)
  updateSubmission: async (submissionId: string, data: UpdateSubmissionDto): Promise<Submission> => {
    const formData = new FormData();

    if (data.githubLink) {
      formData.append('githubLink', data.githubLink);
    }

    if (data.file) {
      formData.append('file', data.file);
    }

    const response = await apiClient.put(`/student/submissions/${submissionId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.submission;
  },
};
