import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { AppNotification } from '@/types/media';
import { getBaseApiUrl, getAuthToken } from '@/services/api';

const NOTIFICATIONS_KEY = '@cinemax_notifications';
const DEVICE_TOKEN_KEY = '@cinemax_device_token';

// Configurer le comportement des notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function loadNotifications(): Promise<AppNotification[]> {
  try {
    const raw = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function saveNotifications(notifications: AppNotification[]): Promise<void> {
  try {
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  } catch (e) {
    console.error('Erreur sauvegarde notifications:', e);
  }
}

/**
 * Demande les permissions et inscrit l'appareil pour recevoir des push notifications.
 * Retourne le token de l'appareil (EAS push token ou device push token).
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  let token: string | null = null;

  if (Device.isDevice) {
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Annonces CinéMax',
          importance: AndroidImportance.DEFAULT,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#7c3aed',
        });
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        console.warn('Permission de notification refusée');
        return null;
      }

      // Récupérer le projectId depuis app.json (extra.eas.projectId)
      const projectId = Constants.expoConfig?.extra?.eas?.projectId;
      if (!projectId) {
        console.warn('projectId introuvable dans app.json : les push notifications EAS ne fonctionneront pas.');
        return null;
      }

      // Sur un development build, on utilise getExpoPushTokenAsync avec le projectId
      try {
        const pushToken = await Notifications.getExpoPushTokenAsync({
          projectId,
        });
        token = pushToken.data;
      } catch (e) {
        const errorMsg = String(e || '');
        if (errorMsg.includes('Firebase') || errorMsg.includes('FCM') || errorMsg.includes('googleServicesFile')) {
          // Firebase non configuré : les push notifications ne fonctionneront pas sans google-services.json
          console.warn(
            'Firebase non configuré : les push notifications sont désactivées. ' +
            'Configure google-services.json dans app.json pour les activer. ' +
            'Voir : https://docs.expo.dev/push-notifications/fcm-credentials/'
          );
        } else {
          console.error('Erreur inscription push (EAS) :', e);
        }
      }

      await AsyncStorage.setItem(DEVICE_TOKEN_KEY, token || '');
    } catch (e) {
      console.error('Erreur inscription push:', e);
    }
  } else {
    console.warn('Les notifications push nécessitent un appareil physique.');
  }

  return token;
}

export async function getDeviceToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(DEVICE_TOKEN_KEY);
  } catch {
    return null;
  }
}

/** Récupère la liste des notifications stockées localement. */
export async function getNotifications(): Promise<AppNotification[]> {
  return loadNotifications();
}

/** Ajoute une notification (appelée quand une push arrive ou via polling API). */
export async function addNotification(notification: Omit<AppNotification, 'id' | 'date' | 'read'>): Promise<void> {
  const notifications = await loadNotifications();
  const newNotif: AppNotification = {
    ...notification,
    id: Date.now().toString() + Math.random().toString(36).slice(2, 9),
    date: new Date().toISOString(),
    read: false,
  };
  notifications.unshift(newNotif);
  await saveNotifications(notifications);
}

async function updateServerNotifications(method: 'POST' | 'DELETE', id?: string): Promise<void> {
  try {
    const authToken = await getAuthToken();
    if (!authToken) return;
    const path = method === 'POST' ? '/api/notifications/read' : '/api/notifications';
    const res = await fetch(`${getBaseApiUrl()}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      },
      ...(method === 'POST' || id ? { body: JSON.stringify(id ? { id } : {}) } : {}),
    });
    if (!res.ok) console.warn(`Mise à jour des notifications serveur impossible (HTTP ${res.status}).`);
  } catch (e) {
    console.warn('Mise à jour des notifications serveur impossible:', e);
  }
}

/** Marque une notification ou toutes les notifications comme lues. */
export async function markAsRead(id?: string): Promise<void> {
  await updateServerNotifications('POST', id);
  const notifications = await loadNotifications();
  notifications.forEach((notification) => {
    if (!id || notification.id === id) notification.read = true;
  });
  await saveNotifications(notifications);
}

/** Supprime une notification du compte connecté. */
export async function removeNotification(id: string): Promise<void> {
  await updateServerNotifications('DELETE', id);
  const notifications = await loadNotifications();
  await saveNotifications(notifications.filter((notification) => notification.id !== id));
}

/** Supprime les notifications du compte connecté. */
export async function clearAllNotifications(): Promise<void> {
  await updateServerNotifications('DELETE');
  await clearLocalNotifications();
}

/** Vide uniquement le cache local, notamment lors de la déconnexion. */
export async function clearLocalNotifications(): Promise<void> {
  await AsyncStorage.removeItem(NOTIFICATIONS_KEY);
}

/** Compte le nombre de notifications non lues. */
export async function getUnreadCount(): Promise<number> {
  const notifications = await loadNotifications();
  return notifications.filter((n) => !n.read).length;
}

/**
 * Envoie un token d'appareil au serveur pour qu'un admin puisse cibler cet appareil.
 * L'API doit exposer POST /api/push-token.
 */
export async function registerDeviceToken(token: string): Promise<void> {
  try {
    const baseUrl = getBaseApiUrl();
    const authToken = await getAuthToken();
    if (!authToken) return;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    headers['Authorization'] = `Bearer ${authToken}`;
    const response = await fetch(`${baseUrl}/api/push-token`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ token }),
    });
    if (!response.ok) console.warn(`Enregistrement du token push refusé (HTTP ${response.status}).`);
  } catch (e) {
    console.warn('Impossible d\'enregistrer le token device sur le serveur:', e);
  }
}

/** Dissocie le token push du compte avant la déconnexion. */
export async function unregisterDeviceToken(): Promise<void> {
  try {
    const authToken = await getAuthToken();
    if (!authToken) return;
    const response = await fetch(`${getBaseApiUrl()}/api/push-token`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (!response.ok) console.warn(`Dissociation du token push refusée (HTTP ${response.status}).`);
  } catch (e) {
    console.warn('Impossible de dissocier le token push du compte:', e);
  }
}

/**
 * Récupère les notifications depuis le serveur (polling).
 * L'API backend retourne { notifications: [...], unread: number }
 * où chaque notification a: { id, title, message, link, read, type, createdAt }
 * Le mobile utilise AppNotification { id, title, body, date, read, data }
 * → on mappe message → body, createdAt → date.
 */
export async function fetchServerNotifications(): Promise<AppNotification[]> {
  try {
    const baseUrl = getBaseApiUrl();
    const authToken = await getAuthToken();
    if (!authToken) return loadNotifications();
    const headers: Record<string, string> = {};
    headers['Authorization'] = `Bearer ${authToken}`;
    const res = await fetch(`${baseUrl}/api/notifications`, { headers });
    if (res.ok) {
      const data = await res.json();
      const serverNotifications = Array.isArray(data.notifications) ? data.notifications : [];
      const notifications: AppNotification[] = serverNotifications.map((notification: any) => ({
        id: notification.id,
        title: notification.title || 'Annonce',
        body: notification.message || '',
        date: notification.createdAt || new Date().toISOString(),
        read: Boolean(notification.read),
        data: notification.link ? { link: notification.link } : undefined,
      }));
      await saveNotifications(notifications);
      return notifications;
    }
  } catch (e) {
    console.warn('Polling notifications serveur:', e);
  }
  return loadNotifications();
}

export interface NotificationSocketCredentials {
  socketUrl: string;
  ticket: string;
}

export async function fetchNotificationSocketCredentials(): Promise<NotificationSocketCredentials | null> {
  const authToken = await getAuthToken();
  if (!authToken) return null;

  const response = await fetch(`${getBaseApiUrl()}/api/notifications/socket-token`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authToken}`,
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) throw new Error(`Ticket WebSocket indisponible (HTTP ${response.status}).`);

  const credentials = await response.json() as Partial<NotificationSocketCredentials>;
  if (typeof credentials.socketUrl !== 'string' || typeof credentials.ticket !== 'string') {
    throw new Error('Réponse WebSocket invalide.');
  }
  return { socketUrl: credentials.socketUrl, ticket: credentials.ticket };
}
