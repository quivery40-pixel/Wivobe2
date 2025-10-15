import webpush from 'web-push';
import { storage } from './storage';
import { Logger } from './logger';

// VAPID keys configuration
const VAPID_PUBLIC_KEY = 'BE1KeIuL3EMi_eRxbyPLum0GXlMwSFFY7nFcHfFdOTF_X9nc3hPSdXn4ToFAv_cyN1EhmQx6LO35EobjhEhvB5Q';
const VAPID_PRIVATE_KEY = 'i_pjMpYMfvgIWjeJsZbkEyVC758tm1rJG8UIrs2p7SM';
const VAPID_EMAIL = 'mailto:admin@wivobe.com';

// Configure web-push with VAPID details
webpush.setVapidDetails(
  VAPID_EMAIL,
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);

export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  url?: string;
  data?: any;
  tag?: string;
  conversationId?: string;
  propertyId?: string;
}

export class PushService {
  /**
   * Send push notification to a specific user
   */
  static async sendToUser(userId: string, payload: PushNotificationPayload): Promise<boolean> {
    try {
      Logger.info('Sending push notification to user', 'push', { 
        userId, 
        title: payload.title 
      });

      const subscriptions = await storage.getUserPushSubscriptions(userId);
      
      if (subscriptions.length === 0) {
        Logger.warn('No push subscriptions found for user', 'push', { userId });
        return false;
      }

      const notificationPayload = JSON.stringify({
        title: payload.title || 'Wivobe - Nuevo mensaje',
        body: payload.body || 'Tienes un nuevo mensaje',
        icon: payload.icon || '/icons/icon-192x192.png',
        badge: payload.badge || '/icons/icon-72x72.png',
        image: payload.image,
        data: {
          url: payload.url || '/conversations',
          conversationId: payload.conversationId,
          propertyId: payload.propertyId,
          timestamp: Date.now(),
          ...payload.data
        },
        tag: payload.tag || 'message',
        actions: [
          {
            action: 'open',
            title: 'Ver mensaje',
            icon: '/icons/icon-72x72.png'
          },
          {
            action: 'close',
            title: 'Cerrar'
          }
        ]
      });

      // Send to all active subscriptions for this user
      const pushPromises = subscriptions.map(async (subscription) => {
        try {
          const pushSubscription = {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dhKey,
              auth: subscription.authKey
            }
          };

          await webpush.sendNotification(pushSubscription, notificationPayload);
          Logger.info('Push notification sent successfully', 'push', { 
            userId, 
            endpoint: subscription.endpoint.substring(0, 50) + '...' 
          });
          return true;
        } catch (error: any) {
          Logger.error('Failed to send push notification', 'push', { 
            userId, 
            endpoint: subscription.endpoint.substring(0, 50) + '...',
            error: error.message 
          });

          // If subscription is invalid (410 Gone), deactivate it
          if (error.statusCode === 410) {
            Logger.info('Deactivating invalid push subscription', 'push', { 
              userId, 
              endpoint: subscription.endpoint 
            });
            await storage.deletePushSubscription(userId, subscription.endpoint);
          }
          return false;
        }
      });

      const results = await Promise.all(pushPromises);
      const successCount = results.filter(result => result).length;
      
      Logger.info('Push notification batch completed', 'push', { 
        userId, 
        total: subscriptions.length, 
        successful: successCount 
      });

      return successCount > 0;
    } catch (error) {
      Logger.error('Error sending push notification', 'push', { userId }, error as Error);
      return false;
    }
  }

  /**
   * Send push notification about new chat message
   */
  static async sendChatMessage(receiverId: string, senderName: string, propertyTitle: string, propertyId: string): Promise<boolean> {
    const payload: PushNotificationPayload = {
      title: `Nuevo mensaje de ${senderName}`,
      body: `Mensaje sobre: ${propertyTitle}`,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      url: `/conversations?propertyId=${propertyId}`,
      tag: `chat-${propertyId}`,
      propertyId,
      data: {
        type: 'chat_message',
        senderName,
        propertyTitle
      }
    };

    return await this.sendToUser(receiverId, payload);
  }

  /**
   * Send test notification
   */
  static async sendTestNotification(userId: string): Promise<boolean> {
    const payload: PushNotificationPayload = {
      title: 'Wivobe - Notificación de prueba',
      body: '¡Las notificaciones push están funcionando correctamente!',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      url: '/conversations',
      tag: 'test',
      data: {
        type: 'test'
      }
    };

    return await this.sendToUser(userId, payload);
  }

  /**
   * Get public VAPID key for frontend
   */
  static getPublicKey(): string {
    return VAPID_PUBLIC_KEY;
  }
}