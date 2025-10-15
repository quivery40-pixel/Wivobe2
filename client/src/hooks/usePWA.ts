import { useState, useEffect } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface PWAInstallInfo {
  canInstall: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isStandalone: boolean;
  install: () => Promise<void>;
  showIOSInstructions: boolean;
}

export const usePWA = (): PWAInstallInfo => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  // Detectar iOS
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
  
  // Detectar si ya está instalado (standalone mode)
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                      (window.navigator as any).standalone === true;

  useEffect(() => {
    // Verificar si ya está instalado
    setIsInstalled(isStandalone);
    console.log('PWA: Hook initialized', { isStandalone, isIOS });

    // Listener para el evento beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('PWA: beforeinstallprompt fired');
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setCanInstall(true);
    };

    // Listener para cuando la app es instalada
    const handleAppInstalled = () => {
      console.log('PWA: App was installed');
      setIsInstalled(true);
      setCanInstall(false);
      setDeferredPrompt(null);
    };

    // Añadir listeners
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Verificar si el service worker está instalado
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(() => {
        console.log('PWA: Service Worker is ready');
        // Simular evento para testing en desarrollo
        if (import.meta.env.DEV && !isStandalone && !isIOS) {
          setTimeout(() => {
            console.log('PWA: Simulating beforeinstallprompt for development');
            setCanInstall(true);
          }, 2000);
        }
      });
    }

    // Cleanup
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [isStandalone, isIOS]);

  const install = async (): Promise<void> => {
    if (!deferredPrompt) {
      throw new Error('No install prompt available');
    }

    try {
      // Mostrar el prompt de instalación
      await deferredPrompt.prompt();
      
      // Esperar a que el usuario responda
      const choiceResult = await deferredPrompt.userChoice;
      
      if (choiceResult.outcome === 'accepted') {
        console.log('PWA: User accepted the install prompt');
      } else {
        console.log('PWA: User dismissed the install prompt');
      }
      
      // Limpiar el prompt
      setDeferredPrompt(null);
      setCanInstall(false);
    } catch (error) {
      console.error('PWA: Error during installation:', error);
      throw error;
    }
  };

  return {
    canInstall: canInstall && !isInstalled,
    isInstalled,
    isIOS,
    isStandalone,
    install,
    showIOSInstructions: isIOS && !isInstalled && !canInstall
  };
};