import apiClient from '../client';

export interface Notification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'SESSION_REMINDER' | 'GRADE_POSTED' | 'BOOTCAMP_INVITE' | 'FEEDBACK_REQUEST' | 'BOOTCAMP_EXPELLED';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsResponse {
  message: string;
  data: Notification[];
}

export interface UnreadCountResponse {
  message: string;
  data: {
    unreadCount: number;
  };
}

export const notificationService = {
  // Get paginated notifications
  getNotifications: async (page: number = 1, limit: number = 20): Promise<Notification[]> => {
    const response = await apiClient.get<NotificationsResponse>('/notifications', {
      params: { page, limit },
    });
    return response.data.data;
  },

  // Get unread notifications count
  getUnreadCount: async (): Promise<number> => {
    const response = await apiClient.get<UnreadCountResponse>('/notifications/unread-count');
    return response.data.data.unreadCount;
  },

  // Mark a notification as read
  markAsRead: async (notificationId: string): Promise<Notification> => {
    const response = await apiClient.patch<{ message: string; data: Notification }>(
      `/notifications/${notificationId}/read`
    );
    return response.data.data;
  },

  // Mark all notifications as read
  markAllAsRead: async (): Promise<number> => {
    const response = await apiClient.patch<{ message: string; data: { modifiedCount: number } }>(
      '/notifications/read-all'
    );
    return response.data.data.modifiedCount;
  },

  // Delete a notification
  deleteNotification: async (notificationId: string): Promise<void> => {
    await apiClient.delete(`/notifications/${notificationId}`);
  },
};
