import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { notificationService } from '@/api/services/notification.service';
import { Bell } from 'lucide-react';
import { NotificationPanel } from './NotificationPanel';

export const NotificationBell = () => {
  const [showPanel, setShowPanel] = useState(false);

  // Poll for unread count every 30 seconds
  const { data: unreadCount } = useQuery({
    queryKey: ['notification-unread-count'],
    queryFn: () => notificationService.getUnreadCount(),
    refetchInterval: 30000, // 30 seconds
  });

  return (
    <div className="relative">
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount !== undefined && unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showPanel && <NotificationPanel onClose={() => setShowPanel(false)} />}
    </div>
  );
};
