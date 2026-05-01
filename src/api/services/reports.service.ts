import apiClient from "../client";

export interface SystemOverview {
  bootcamps: {
    total: number;
    active: number;
    inactive: number;
  };
  students: {
    total: number;
    active: number;
    enrolled: number;
  };
  sessions: {
    total: number;
    completed: number;
    scheduled: number;
  };
  divisions: number;
  instructors: number;
}

const reportsService = {
  getSystemOverview: async (): Promise<SystemOverview> => {
    const response = await apiClient.get("/admin/reports/overview");
    return response.data.data;
  },
};

export default reportsService;
