import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

const VAPID_PUBLIC_KEY = 'BE1KeIuL3EMi_eRxbyPLum0GXlMwSFFY7nFcHfFdOTF_X9nc3hPSdXn4ToFAv_cyN1EhmQx6LO35EobjhEhvB5Q';

interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export function usePushNotifications() {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Verificar soporte para notificaciones push
    const supported = 'serviceWorker' in navigator && 
                     'PushManager' in window && 
                     'Notification' in window;
    setIsSupported(supported);

    if (supported) {
      checkSubscription();
    }
  }, []);

  const checkSubscription = async () => {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        const sub = await registration.pushManager.getSubscription();
        if (sub) {
          const subscriptionData = {
            endpoint: sub.endpoint,
            keys: {
              p256dh: arrayBufferToBase64(sub.getKey('p256dh')),
              auth: arrayBufferToBase64(sub.getKey('auth'))
            }
          };
          setSubscription(subscriptionData);
          setIsSubscribed(true);
        }
      }
    } catch (error) {
      console.error('Error checking subscription:', error);
    }
  };

  const requestPermission = async (): Promise<boolean> => {
    if (!isSupported) {
      toast({
        title: "No compatible",
        description: "Tu navegador no soporta notificaciones push",
        variant: "destructive"
      });
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      toast({
        title: "Permisos denegados",
        description: "Las notificaciones están bloqueadas. Puedes habilitarlas en la configuración del navegador.",
        variant: "destructive"
      });
      return false;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      toast({
        title: "¡Perfecto!",
        description: "Notificaciones habilitadas. Te avisaremos cuando recibas nuevos mensajes.",
        variant: "default"
      });
      return true;
    } else {
      toast({
        title: "Permisos necesarios",
        description: "Para recibir notificaciones de nuevos mensajes, necesitamos tu permiso.",
        variant: "destructive"
      });
      return false;
    }
  };

  const subscribe = async (): Promise<boolean> => {
    if (!isSupported) {
      return false;
    }

    setIsLoading(true);
    try {
      // Verificar permiso
      const hasPermission = await requestPermission();
      if (!hasPermission) {
        setIsLoading(false);
        return false;
      }

      // Registrar service worker si no está registrado
      let registration = await navigator.serviceWorker.getRegistration();
      if (!registration) {
        registration = await navigator.serviceWorker.register('/sw.js');
        await navigator.serviceWorker.ready;
      }

      // Crear suscripción push
      const pushSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });

      const subscriptionData = {
        endpoint: pushSubscription.endpoint,
        keys: {
          p256dh: arrayBufferToBase64(pushSubscription.getKey('p256dh')),
          auth: arrayBufferToBase64(pushSubscription.getKey('auth'))
        }
      };

      // Enviar suscripción al servidor
      await apiRequest('POST', '/api/push/subscribe', subscriptionData);

      setSubscription(subscriptionData);
      setIsSubscribed(true);
      
      toast({
        title: "¡Listo!",
        description: "Recibirás notificaciones cuando tengas nuevos mensajes",
        variant: "default"
      });

      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      toast({
        title: "Error",
        description: "No pudimos activar las notificaciones. Intenta de nuevo.",
        variant: "destructive"
      });
      setIsLoading(false);
      return false;
    }
  };

  const unsubscribe = async (): Promise<boolean> => {
    if (!subscription) {
      return false;
    }

    setIsLoading(true);
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        const pushSubscription = await registration.pushManager.getSubscription();
        if (pushSubscription) {
          await pushSubscription.unsubscribe();
        }
      }

      // Notificar al servidor
      await apiRequest('POST', '/api/push/unsubscribe', {
        endpoint: subscription.endpoint
      });

      setSubscription(null);
      setIsSubscribed(false);
      
      toast({
        title: "Desactivado",
        description: "Ya no recibirás notificaciones push",
        variant: "default"
      });

      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      toast({
        title: "Error",
        description: "No pudimos desactivar las notificaciones",
        variant: "destructive"
      });
      setIsLoading(false);
      return false;
    }
  };

  const testNotification = async () => {
    if (!subscription) {
      toast({
        title: "No suscrito",
        description: "Primero activa las notificaciones",
        variant: "destructive"
      });
      return;
    }

    try {
      await apiRequest('POST', '/api/push/test');
      
      toast({
        title: "Enviado",
        description: "Deberías recibir una notificación de prueba",
        variant: "default"
      });
    } catch (error) {
      console.error('Error testing notification:', error);
      toast({
        title: "Error",
        description: "No pudimos enviar la notificación de prueba",
        variant: "destructive"
      });
    }
  };

  return {
    isSupported,
    isSubscribed,
    subscription,
    isLoading,
    subscribe,
    unsubscribe,
    testNotification,
    requestPermission
  };
}

// Utility functions
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function arrayBufferToBase64(buffer: ArrayBuffer | null): string {
  if (!buffer) return '';
  
  const bytes = new Uint8Array(buffer);
  let binary = '';
  bytes.forEach(byte => binary += String.fromCharCode(byte));
  return window.btoa(binary);
}