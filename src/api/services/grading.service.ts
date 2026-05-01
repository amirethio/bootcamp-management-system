import apiClient from '../client';

export interface GradingSubmission {
  _id: string;
  task: {
    _id: string;
    title: string;
    submissionType: 'File' | 'Link' | 'Both';
  };
  student: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  fileUrl?: string;
  githubLink?: string;
  status: 'Pending' | 'Graded' | 'Returned';
  score?: number;
  instructorFeedback?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface GradeSubmissionDto {
  score: number; // 0-100
  instructorFeedback: string;
}

export interface ReturnSubmissionDto {
  instructorFeedback: string;
}

export const gradingService = {
  // Get all pending submissions for a bootcamp
  getPendingSubmissions: async (bootcampId: string): Promise<GradingSubmission[]> => {
    const response = await apiClient.get(`/instructor/bootcamps/${bootcampId}/submissions/pending`);
    return response.data.pendings || [];
  },

  // Get single submission detail
  getSubmission: async (bootcampId: string, submissionId: string): Promise<GradingSubmission> => {
    const response = await apiClient.get(`/instructor/bootcamps/${bootcampId}/submissions/${submissionId}`);
    return response.data.submission;
  },

  // Grade a submission
  gradeSubmission: async (bootcampId: string, submissionId: string, data: GradeSubmissionDto): Promise<GradingSubmission> => {
    const response = await apiClient.post(`/instructor/bootcamps/${bootcampId}/submissions/${submissionId}/grade`, data);
    return response.data.submission;
  },

  // Return submission for resubmission
  returnForResubmission: async (bootcampId: string, submissionId: string, data: ReturnSubmissionDto): Promise<void> => {
    await apiClient.patch(`/instructor/bootcamps/${bootcampId}/submissions/${submissionId}/return`, data);
  },
};
