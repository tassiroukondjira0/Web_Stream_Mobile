import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AppState } from 'react-native';
import { AppNotification } from '@/types/media';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import {
  markAsRead,
  removeNotification,
  clearAllNotifications,
  getUnreadCount,
  registerForPushNotificationsAsync,
  registerDeviceToken,
  fetchServerNotifications,
  fetchNotificationSocketCredentials,
} from '@/services/notification.service';

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  refreshNotifications: () => Promise<void>;
  handleMarkAsRead: (id: string) => Promise<void>;
  handleMarkAllAsRead: () => Promise<void>;
  handleRemoveNotification: (id: string) => Promise<void>;
  handleClearAll: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);
const NOTIFICATION_FALLBACK_POLL_INTERVAL_MS = 60000;

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [notificationsOwnerId, setNotificationsOwnerId] = useState<string | null>(null);
  const { user, isLoading: authLoading } = useAuth();
  const userId = user && user.id !== 'unknown' ? user.id : null;

  const refreshNotifications = useCallback(async () => {
    if (!userId) return;
    const notifs = await fetchServerNotifications();
    const count = await getUnreadCount();
    setNotifications(notifs);
    setUnreadCount(count);
    setNotificationsOwnerId(userId);
  }, [userId]);

  useEffect(() => {
    if (authLoading) return;
    if (!userId) return;

    let active = true;
    void registerForPushNotificationsAsync()
      .then((token) => {
        if (active && token) return registerDeviceToken(token);
      })
      .catch((error) => console.warn('Inscription push impossible:', error));

    return () => {
      active = false;
    };
  }, [authLoading, userId, refreshNotifications]);

  useEffect(() => {
    if (authLoading || !userId) return;
    let active = true;
    let handledResponseId: string | null = null;
    const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
      const responseId = response.notification.request.identifier;
      if (handledResponseId === responseId) return;
      handledResponseId = responseId;
      setTimeout(() => {
        if (handledResponseId === responseId) handledResponseId = null;
      }, 1000);

      const data = response.notification.request.content.data;
      const notificationId = typeof data?.notificationId === 'string' ? data.notificationId : null;
      if (notificationId) {
        void markAsRead(notificationId).then(refreshNotifications);
        router.push({ pathname: '/notifications', params: { notificationId } });
      } else {
        router.push('/notifications');
        void refreshNotifications();
      }
      void Notifications.clearLastNotificationResponseAsync().catch(() => {});
    };
    const subscription = Notifications.addNotificationReceivedListener(() => {
      void refreshNotifications();
    });

    const responseSubscription = Notifications.addNotificationResponseReceivedListener(handleNotificationResponse);
    void Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (active && response) handleNotificationResponse(response);
      })
      .catch((error) => console.warn('Lecture de la notification ouverte impossible:', error));

    return () => {
      active = false;
      subscription.remove();
      responseSubscription.remove();
    };
  }, [authLoading, userId, refreshNotifications]);

  useEffect(() => {
    if (authLoading || !userId) return;
    let isForeground = AppState.currentState !== 'background' && AppState.currentState !== 'inactive';
    let socket: WebSocket | null = null;
    let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
    let fallbackInterval: ReturnType<typeof setInterval> | null = null;
    let reconnectAttempt = 0;
    let socketReady = false;
    let disposed = false;
    let connecting = false;

    const stopFallback = () => {
      if (!fallbackInterval) return;
      clearInterval(fallbackInterval);
      fallbackInterval = null;
    };
    const startFallback = () => {
      if (fallbackInterval || disposed || !isForeground) return;
      fallbackInterval = setInterval(() => void refreshNotifications(), NOTIFICATION_FALLBACK_POLL_INTERVAL_MS);
    };
    const scheduleReconnect = () => {
      if (disposed || !isForeground || reconnectTimeout) return;
      const delay = Math.min(30000, 1000 * 2 ** Math.min(reconnectAttempt, 5));
      reconnectAttempt += 1;
      reconnectTimeout = setTimeout(() => {
        reconnectTimeout = null;
        void connect();
      }, delay + Math.random() * 500);
    };
    const connect = async () => {
      if (disposed || !isForeground || connecting || socket) return;
      connecting = true;
      try {
        const credentials = await fetchNotificationSocketCredentials();
        if (!credentials) {
          startFallback();
          scheduleReconnect();
          return;
        }
        if (disposed || !isForeground) return;

        const client = new WebSocket(credentials.socketUrl);
        socket = client;
        client.onopen = () => {
          if (disposed || !isForeground) {
            client.close();
            return;
          }
          client.send(JSON.stringify({ type: 'authenticate', ticket: credentials.ticket }));
        };
        client.onmessage = (event) => {
          try {
            const payload = JSON.parse(String(event.data)) as { type?: string };
            if (payload.type === 'ready') {
              socketReady = true;
              reconnectAttempt = 0;
              stopFallback();
              void refreshNotifications();
            } else if (payload.type === 'notifications.updated' && socketReady) {
              void refreshNotifications();
            }
          } catch {
            // Ignore malformed socket messages.
          }
        };
        client.onerror = () => client.close();
        client.onclose = () => {
          if (socket === client) socket = null;
          socketReady = false;
          startFallback();
          scheduleReconnect();
        };
      } catch {
        startFallback();
        scheduleReconnect();
      } finally {
        connecting = false;
      }
    };
    const startConnection = () => {
      if (isForeground) return;
      isForeground = true;
      void refreshNotifications();
      startFallback();
      void connect();
    };
    const stopConnection = () => {
      isForeground = false;
      socketReady = false;
      stopFallback();
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
        reconnectTimeout = null;
      }
      const currentSocket = socket;
      socket = null;
      currentSocket?.close();
    };

    const initialRefreshTimeout = setTimeout(() => {
      if (isForeground && !disposed) void refreshNotifications();
    }, 0);
    if (isForeground) {
      startFallback();
      void connect();
    }
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') startConnection();
      else stopConnection();
    });
    return () => {
      disposed = true;
      clearTimeout(initialRefreshTimeout);
      stopConnection();
      subscription.remove();
    };
  }, [authLoading, userId, refreshNotifications]);

  const handleMarkAsRead = useCallback(async (id: string) => {
    await markAsRead(id);
    await refreshNotifications();
  }, [refreshNotifications]);

  const handleMarkAllAsRead = useCallback(async () => {
    await markAsRead();
    await refreshNotifications();
  }, [refreshNotifications]);

  const handleRemoveNotification = useCallback(async (id: string) => {
    await removeNotification(id);
    await refreshNotifications();
  }, [refreshNotifications]);

  const handleClearAll = useCallback(async () => {
    await clearAllNotifications();
    await refreshNotifications();
  }, [refreshNotifications]);

  const hasNotificationsForCurrentUser = userId !== null && notificationsOwnerId === userId;

  return (
    <NotificationContext.Provider
      value={{
        notifications: hasNotificationsForCurrentUser ? notifications : [],
        unreadCount: hasNotificationsForCurrentUser ? unreadCount : 0,
        refreshNotifications,
        handleMarkAsRead,
        handleMarkAllAsRead,
        handleRemoveNotification,
        handleClearAll,
      }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
