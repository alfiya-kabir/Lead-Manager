import { useToast } from '@/contexts/ToastContext';
import { useState, useEffect, useCallback } from 'react';


export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
  persistent?: boolean;
  action?: {
    label: string;
    url?: string;
    callback?: () => void;
  };
  priority?: 'low' | 'medium' | 'high';
  category?: 'lead' | 'deal' | 'task' | 'meeting' | 'system';
  autoHide?: boolean;
  duration?: number;
}

export interface NotificationSettings {
  enableBrowserNotifications: boolean;
  enableToastNotifications: boolean;
  enableSoundNotifications: boolean;
  categories: {
    lead: boolean;
    deal: boolean;
    task: boolean;
    meeting: boolean;
    system: boolean;
  };
  priorityLevels: {
    low: boolean;
    medium: boolean;
    high: boolean;
  };
}

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  settings: NotificationSettings;
//   addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAllNotifications: () => void;
  updateSettings: (settings: Partial<NotificationSettings>) => void;
  requestPermission: () => Promise<boolean>;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  enableBrowserNotifications: false,
  enableToastNotifications: true,
  enableSoundNotifications: false,
  categories: {
    lead: true,
    deal: true,
    task: true,
    meeting: true,
    system: true
  },
  priorityLevels: {
    low: true,
    medium: true,
    high: true
  }
};

export const useNotifications = (): UseNotificationsReturn => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const { success } = useToast();

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('notificationSettings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (error) {
      }
    }
  }, []);

  // Save settings to localStorage when they change
  useEffect(() => {
    localStorage.setItem('notificationSettings', JSON.stringify(settings));
  }, [settings]);

  // Initialize with mock notifications
  useEffect(() => {
    const mockNotifications: Notification[] = [
      {
        id: '1',
        title: 'New lead assigned',
        message: 'John Doe from TechCorp has been assigned to you',
        type: 'info',
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        read: false,
        category: 'lead',
        priority: 'medium',
        action: { label: 'View Lead', url: '/app/leads/1' }
      },
      {
        id: '2',
        title: 'Meeting reminder',
        message: 'Demo with Sarah Johnson in 30 minutes',
        type: 'warning',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        read: false,
        category: 'meeting',
        priority: 'high',
        action: { label: 'Join Meeting', url: '/app/meetings/2' }
      },
      {
        id: '3',
        title: 'Deal closed',
        message: 'Congratulations! InnovateCo deal worth $45,000 closed',
        type: 'success',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: true,
        category: 'deal',
        priority: 'high'
      },
      {
        id: '4',
        title: 'Task overdue',
        message: 'Follow-up with Digital Dynamics is overdue',
        type: 'error',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        read: false,
        category: 'task',
        priority: 'high',
        action: { label: 'Complete Task', url: '/app/tasks/4' }
      },
      {
        id: '5',
        title: 'Weekly report ready',
        message: 'Your sales performance report for this week is available',
        type: 'info',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        read: true,
        category: 'system',
        priority: 'low',
        action: { label: 'View Report', url: '/app/reports/weekly' }
      }
    ];

    setNotifications(mockNotifications);
  }, []);

  // Simulate real-time notifications
//   useEffect(() => {
//     const interval = setInterval(() => {
//       // Randomly generate new notifications
//       if (Math.random() > 0.85) {
//         const newNotification = generateRandomNotification();
//         addNotification(newNotification);
//       }
//     }, 10000); // Check every 10 seconds

//     return () => clearInterval(interval);
//   }, []);

//   const generateRandomNotification = (): Omit<Notification, 'id' | 'timestamp'> => {
//     const templates = [
//       {
//         title: 'New lead generated',
//         message: 'A new lead from website form has been created',
//         type: 'info' as const,
//         category: 'lead' as const,
//         priority: 'medium' as const,
//         action: { label: 'View Lead', url: '/app/leads/new' }
//       },
//       {
//         title: 'Lead score updated',
//         message: 'Sarah Martinez lead score increased to 85',
//         type: 'success' as const,
//         category: 'lead' as const,
//         priority: 'low' as const
//       },
//       {
//         title: 'Meeting scheduled',
//         message: 'Demo call with TechCorp scheduled for tomorrow',
//         type: 'info' as const,
//         category: 'meeting' as const,
//         priority: 'medium' as const,
//         action: { label: 'View Calendar', url: '/app/calendar' }
//       },
//       {
//         title: 'Deal moved to negotiation',
//         message: 'InnovateCo deal moved to negotiation stage',
//         type: 'warning' as const,
//         category: 'deal' as const,
//         priority: 'high' as const,
//         action: { label: 'View Deal', url: '/app/deals/innovateco' }
//       }
//     ];

//     return templates[Math.floor(Math.random() * templates.length)];
//   };

//   const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
//     const newNotification: Notification = {
//       ...notification,
//       id: Date.now().toString(),
//       timestamp: new Date().toISOString(),
//       read: false
//     };

//     setNotifications(prev => [newNotification, ...prev]);

//     // Check if notification should be shown based on settings
//     const shouldShow = 
//       settings.categories[notification.category || 'system'] &&
//       settings.priorityLevels[notification.priority || 'medium'];

//     if (shouldShow) {
//       // Show toast notification
//       if (settings.enableToastNotifications) {
//         toast({
//           title: notification.title,
//           description: notification.message,
//           variant: notification.type === 'error' ? 'destructive' : 'default',
//           duration: notification.autoHide === false ? undefined : (notification.duration || 5000)
//         });
//       }

//       // Show browser notification
//       if (settings.enableBrowserNotifications && 'Notification' in window) {
//         if (Notification.permission === 'granted') {
//           new Notification(notification.title, {
//             body: notification.message,
//             icon: '/favicon.ico',
//             tag: notification.id
//           });
//         }
//       }

//       // Play sound notification
//       if (settings.enableSoundNotifications) {
//         // You can add sound notification logic here
//         console.log('🔔 Sound notification triggered');
//       }
//     }
//   }, [settings, toast]);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const updateSettings = useCallback((newSettings: Partial<NotificationSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return {
    notifications,
    unreadCount,
    settings,
    // addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAllNotifications,
    updateSettings,
    requestPermission
  };
};