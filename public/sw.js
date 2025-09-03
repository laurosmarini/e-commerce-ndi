// Service worker for offline capabilities
const CACHE_NAME = 'holographic-ecommerce-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  // CSS files
  '/src/index.css',
  // JS files
  '/src/main.tsx',
  '/src/App.tsx',
  // Component files
  '/src/components/three/ThreeScene.tsx',
  '/src/components/three/ProductLoader.tsx',
  '/src/components/three/LODSystem.tsx',
  '/src/components/three/HolographicProductViewer.tsx',
  '/src/components/three/MaterialVariant.tsx',
  '/src/components/three/DynamicIntensityController.tsx',
  '/src/components/three/useHolographicShader.ts',
  // Asset files
  '/public/images/logo.png',
  // Font files if any
];

// Install event - cache static assets
self.addEventListener('install', (event: any) => {
  console.log('Service Worker: Installing...');
  
  // Perform install steps
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching static assets');
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.error('Service Worker: Failed to cache assets', error);
      })
  );
});

// Fetch event - serve cached content when offline
self.addEventListener('fetch', (event: any) => {
  console.log('Service Worker: Fetching', event.request.url);
  
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached response if found
        if (response) {
          console.log('Service Worker: Serving from cache', event.request.url);
          return response;
        }
        
        // Clone the request because it's a stream and can only be consumed once
        const fetchRequest = event.request.clone();
        
        // Try to fetch from network
        return fetch(fetchRequest)
          .then((response) => {
            // Check if we received a valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Clone the response because it's a stream and can only be consumed once
            const responseToCache = response.clone();
            
            // Cache the response for future use
            caches.open(CACHE_NAME)
              .then((cache) => {
                console.log('Service Worker: Caching new resource', event.request.url);
                cache.put(event.request, responseToCache);
              });
            
            return response;
          })
          .catch((error) => {
            console.error('Service Worker: Network fetch failed', error);
            // Optionally return a fallback page or offline page
            return caches.match('/offline.html');
          });
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event: any) => {
  console.log('Service Worker: Activating...');
  
  const cacheWhitelist = [CACHE_NAME];
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheWhitelist.indexOf(cacheName) === -1) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activation completed');
        // Claim clients to trigger immediate control
        return self.clients.claim();
      })
  );
});

// Handle push notifications
self.addEventListener('push', (event: any) => {
  console.log('Service Worker: Push received');
  
  let title = 'Holographic E-Commerce';
  let options = {
    body: 'New updates available',
    icon: '/public/images/logo.png',
    badge: '/public/images/logo.png'
  };
  
  if (event.data) {
    const data = JSON.parse(event.data.text());
    title = data.title || title;
    options = {
      body: data.body || options.body,
      icon: data.icon || options.icon,
      badge: data.badge || options.badge,
      data: data
    };
  }
  
  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event: any) => {
  console.log('Service Worker: Notification click received');
  
  event.notification.close();
  
  event.waitUntil(
    self.clients.matchAll({ type: 'window' })
      .then((clientList) => {
        // If there's already a window open, focus it
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url === '/' && 'focus' in client) {
            return client.focus();
          }
        }
        
        // If not, open a new window
        if (self.clients.openWindow) {
          return self.clients.openWindow('/');
        }
      })
  );
});

// Handle background sync
self.addEventListener('sync', (event: any) => {
  console.log('Service Worker: Sync event', event.tag);
  
  if (event.tag === 'sync-cart') {
    event.waitUntil(
      // In a real implementation, this would sync the cart data
      syncCartData()
    );
  }
});

// Sync cart data function
async function syncCartData() {
  console.log('Service Worker: Syncing cart data');
  
  // This is a placeholder - in a real implementation, this would:
  // 1. Retrieve pending cart operations from IndexedDB
  // 2. Send them to the server
  // 3. Update local state based on server response
  // 4. Handle conflicts and errors
  
  try {
    // Simulate sync operation
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('Service Worker: Cart data synced successfully');
  } catch (error) {
    console.error('Service Worker: Failed to sync cart data', error);
  }
}

// Handle periodic background sync
self.addEventListener('periodicsync', (event: any) => {
  console.log('Service Worker: Periodic sync event', event.tag);
  
  if (event.tag === 'update-products') {
    event.waitUntil(
      // In a real implementation, this would update product data
      updateProductData()
    );
  }
});

// Update product data function
async function updateProductData() {
  console.log('Service Worker: Updating product data');
  
  // This is a placeholder - in a real implementation, this would:
  // 1. Fetch latest product data from server
  // 2. Update local cache
  // 3. Notify clients of updates
  
  try {
    // Simulate update operation
    await new Promise(resolve => setTimeout(resolve, 3000));
    console.log('Service Worker: Product data updated successfully');
  } catch (error) {
    console.error('Service Worker: Failed to update product data', error);
  }
}

export {}; // Make this a module to avoid TypeScript errors