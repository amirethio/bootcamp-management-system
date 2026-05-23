import apiClient from '../client';

export interface QRCodeData {
  qrToken: string;
  qrCodeImage: string;
  expiresAt: string;
  isActive: boolean;
}

export interface AttendanceScanResult {
  message: string;
  attendance: {
    session: {
      _id: string;
      title: string;
      startTime: string;
    };
    status: 'Present' | 'Late';
    markedAt: string;
  };
}

export interface LiveAttendanceRecord {
  student: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  status: 'Present' | 'Late' | 'Excused' | 'Not Marked';
  markedAt: string | null;
  hasApprovedPermission: boolean;
}

export interface LiveAttendanceResponse {
  message: string;
  attendance: LiveAttendanceRecord[];
  stats: {
    total: number;
    present: number;
    late: number;
    excused: number;
    notMarked: number;
  };
}

export const attendanceQRService = {
  // Generate QR code for a session
  generateQR: async (sessionId: string): Promise<QRCodeData> => {
    const response = await apiClient.post<{ message: string } & QRCodeData>(
      `/attendance/sessions/${sessionId}/attendance/qr/generate`,
    );
    return {
      qrToken: response.data.qrToken,
      qrCodeImage: response.data.qrCodeImage,
      expiresAt: response.data.expiresAt,
      isActive: response.data.isActive,
    };
  },

  // Deactivate QR code
  deactivateQR: async (sessionId: string): Promise<void> => {
    await apiClient.post(`/attendance/sessions/${sessionId}/attendance/qr/deactivate`);
  },

  // Scan QR code and mark attendance
  scanQR: async (qrToken: string): Promise<AttendanceScanResult> => {
    const response = await apiClient.post<AttendanceScanResult>('/attendance/scan', {
      qrToken,
    });
    return response.data;
  },

  // Get live attendance feed
  getLiveAttendance: async (sessionId: string): Promise<LiveAttendanceResponse> => {
    const response = await apiClient.get<LiveAttendanceResponse>(
      `/attendance/sessions/${sessionId}/attendance/live`,
    );
    return response.data;
  },

  // Finalize attendance and end session
  finalizeAttendance: async (sessionId: string): Promise<{ message: string; studentsMarked: number; sessionStatus: string }> => {
    const response = await apiClient.post<{ message: string; studentsMarked: number; sessionStatus: string }>(
      `/attendance/sessions/${sessionId}/attendance/finalize`
    );
    return response.data;
  },
};
