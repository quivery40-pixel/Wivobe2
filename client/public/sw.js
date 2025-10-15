// Service Worker para Wivobe PWA
const CACHE_NAME = 'wivobe-v2';
const STATIC_CACHE_NAME = 'wivobe-static-v2';
const DYNAMIC_CACHE_NAME = 'wivobe-dynamic-v2';

// Archivos críticos que se cachean inmediatamente
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/offline.html',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Archivos que se cachean dinámicamente
const DYNAMIC_CACHE_PATTERNS = [
  '/properties',
  '/owner-dashboard',
  '/investor-dashboard'
];

// Instalación del Service Worker
self.addEventListener('install', event => {
  console.log('[SW] Installing Service Worker...');
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME)
      .then(cache => {
        console.log('[SW] Precaching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .catch(err => {
        console.error('[SW] Error precaching static assets:', err);
        // Continuar aunque fallen algunos archivos
        return Promise.resolve();
      })
  );
  self.skipWaiting();
});

// Activación del Service Worker
self.addEventListener('activate', event => {
  console.log('[SW] Activating Service Worker...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== STATIC_CACHE_NAME && cacheName !== DYNAMIC_CACHE_NAME) {
            console.log('[SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Interceptar requests
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  // Solo cachear requests GET
  if (request.method !== 'GET') {
    return;
  }

  // Ignorar extensiones del navegador
  if (url.protocol === 'chrome-extension:' || url.protocol === 'moz-extension:') {
    return;
  }

  // Estrategia Cache First para assets estáticos
  if (isStaticAsset(request.url)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Estrategia Network Only para API calls (seguridad - evitar datos obsoletos)
  if (request.url.includes('/api/')) {
    event.respondWith(fetch(request));
    return;
  }

  // Estrategia App Shell para navegación
  if (request.mode === 'navigate') {
    event.respondWith(appShellResponse(request));
    return;
  }

  // Estrategia Stale While Revalidate para páginas
  if (isDynamicPage(request.url)) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  // Por defecto, Network First
  event.respondWith(networkFirst(request));
});

// Estrategia Cache First
async function cacheFirst(request) {
  try {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }

    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(STATIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.error('[SW] Cache First failed:', error);
    return new Response('Offline', { status: 503 });
  }
}

// Estrategia Network First
async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.error('[SW] Network failed, trying cache:', error);
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Retornar página offline para navegación
    if (request.destination === 'document') {
      return caches.match('/offline.html') || new Response('Offline', { 
        status: 503,
        statusText: 'Service Unavailable'
      });
    }
    
    return new Response('Offline', { status: 503 });
  }
}

// Estrategia Stale While Revalidate
async function staleWhileRevalidate(request) {
  const cache = await caches.open(DYNAMIC_CACHE_NAME);
  const cachedResponse = await cache.match(request);
  
  const fetchPromise = fetch(request).then(networkResponse => {
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  }).catch(err => {
    console.error('[SW] Network failed in stale-while-revalidate:', err);
    return cachedResponse;
  });

  return cachedResponse || fetchPromise;
}

// App Shell Response para navegación
async function appShellResponse(request) {
  try {
    // Intentar cargar desde la red primero
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
      return networkResponse;
    }
  } catch (error) {
    console.log('[SW] Network failed for navigation, trying cache');
  }

  // Fallback a cache
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  // Fallback a index.html (App Shell)
  const appShell = await caches.match('/index.html');
  if (appShell) {
    return appShell;
  }

  // Último fallback a página offline
  return caches.match('/offline.html') || new Response('Offline', { 
    status: 503,
    statusText: 'Service Unavailable'
  });
}

// Verificar si es un asset estático
function isStaticAsset(url) {
  return url.includes('.css') || 
         url.includes('.js') || 
         url.includes('.png') || 
         url.includes('.jpg') || 
         url.includes('.jpeg') || 
         url.includes('.gif') || 
         url.includes('.svg') || 
         url.includes('.ico') ||
         url.includes('/icons/') ||
         url.includes('fonts.googleapis.com') ||
         url.includes('fonts.gstatic.com');
}

// Verificar si es una página dinámica
function isDynamicPage(url) {
  return DYNAMIC_CACHE_PATTERNS.some(pattern => url.includes(pattern));
}

// Manejar notificaciones push
self.addEventListener('push', event => {
  console.log('[SW] Push received:', event);
  
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch (e) {
      console.error('[SW] Error parsing push payload:', e);
      payload = { title: 'Nuevo mensaje', body: event.data.text() || 'Tienes un nuevo mensaje en Wivobe' };
    }
  }

  const options = {
    title: payload.title || 'Wivobe - Nuevo mensaje',
    body: payload.body || 'Tienes un nuevo mensaje',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    image: payload.image || null,
    data: {
      url: payload.url || '/conversations',
      timestamp: Date.now(),
      conversationId: payload.conversationId,
      propertyId: payload.propertyId,
      ...payload.data
    },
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
    ],
    tag: payload.tag || 'message',
    renotify: false,
    silent: false,
    vibrate: [200, 100, 200, 100, 200],
    requireInteraction: false
  };

  event.waitUntil(
    self.registration.showNotification(options.title, options)
  );
});

// Manejar clicks en notificaciones
self.addEventListener('notificationclick', event => {
  console.log('[SW] Notification click received:', event);
  
  event.notification.close();

  if (event.action === 'close') {
    return;
  }

  const urlToOpen = event.notification.data?.url || '/conversations';

  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(clientList => {
      // Buscar ventana existente con la URL
      for (const client of clientList) {
        if (client.url.includes(urlToOpen.split('?')[0]) && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Si no hay ventana abierta, crear nueva
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

// Sincronización en background (futuro)
self.addEventListener('sync', event => {
  console.log('[SW] Background sync:', event.tag);
  // Implementar sincronización offline en el futuro
});

// Manejar actualizaciones
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});