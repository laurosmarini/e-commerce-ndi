// Offline storage service using IndexedDB
import productManagementService, { Product } from '../components/ecommerce/ProductManagementService';
import shoppingCartService, { CartItem } from '../components/ecommerce/ShoppingCartService';

// Database configuration
const DB_NAME = 'HolographicEcommerceDB';
const DB_VERSION = 1;
const STORE_NAMES = {
  PRODUCTS: 'products',
  CART: 'cart',
  USER_DATA: 'user_data',
  CACHE: 'cache'
};

// Offline storage service
class OfflineStorageService {
  private db: IDBDatabase | null = null;
  private isInitialized = false;
  
  // Initialize database
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }
    
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      
      request.onerror = () => {
        console.error('OfflineStorage: Failed to open database', request.error);
        reject(request.error);
      };
      
      request.onsuccess = () => {
        this.db = request.result;
        this.isInitialized = true;
        console.log('OfflineStorage: Database initialized');
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create products store
        if (!db.objectStoreNames.contains(STORE_NAMES.PRODUCTS)) {
          const productStore = db.createObjectStore(STORE_NAMES.PRODUCTS, { keyPath: 'id' });
          productStore.createIndex('category', 'category', { unique: false });
          productStore.createIndex('tags', 'tags', { unique: false, multiEntry: true });
        }
        
        // Create cart store
        if (!db.objectStoreNames.contains(STORE_NAMES.CART)) {
          const cartStore = db.createObjectStore(STORE_NAMES.CART, { keyPath: 'id' });
        }
        
        // Create user data store
        if (!db.objectStoreNames.contains(STORE_NAMES.USER_DATA)) {
          const userDataStore = db.createObjectStore(STORE_NAMES.USER_DATA, { keyPath: 'key' });
        }
        
        // Create cache store
        if (!db.objectStoreNames.contains(STORE_NAMES.CACHE)) {
          const cacheStore = db.createObjectStore(STORE_NAMES.CACHE, { keyPath: 'url' });
          cacheStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
        
        console.log('OfflineStorage: Database structure created');
      };
    });
  }
  
  // Save products to offline storage
  async saveProducts(products: Product[]): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    const transaction = this.db.transaction([STORE_NAMES.PRODUCTS], 'readwrite');
    const store = transaction.objectStore(STORE_NAMES.PRODUCTS);
    
    // Clear existing products
    await new Promise((resolve, reject) => {
      const clearRequest = store.clear();
      clearRequest.onsuccess = () => resolve(clearRequest.result);
      clearRequest.onerror = () => reject(clearRequest.error);
    });
    
    // Add new products
    for (const product of products) {
      await new Promise((resolve, reject) => {
        const addRequest = store.add(product);
        addRequest.onsuccess = () => resolve(addRequest.result);
        addRequest.onerror = () => reject(addRequest.error);
      });
    }
    
    console.log(`OfflineStorage: Saved ${products.length} products`);
  }
  
  // Get products from offline storage
  async getProducts(): Promise<Product[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    const transaction = this.db.transaction([STORE_NAMES.PRODUCTS], 'readonly');
    const store = transaction.objectStore(STORE_NAMES.PRODUCTS);
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result as Product[]);
      request.onerror = () => reject(request.error);
    });
  }
  
  // Save cart to offline storage
  async saveCart(userId: string, items: CartItem[]): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    const transaction = this.db.transaction([STORE_NAMES.CART], 'readwrite');
    const store = transaction.objectStore(STORE_NAMES.CART);
    
    const cartData = {
      id: userId,
      items,
      timestamp: Date.now()
    };
    
    return new Promise((resolve, reject) => {
      const request = store.put(cartData);
      request.onsuccess = () => {
        console.log('OfflineStorage: Cart saved');
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }
  
  // Get cart from offline storage
  async getCart(userId: string): Promise<CartItem[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    const transaction = this.db.transaction([STORE_NAMES.CART], 'readonly');
    const store = transaction.objectStore(STORE_NAMES.CART);
    
    return new Promise((resolve, reject) => {
      const request = store.get(userId);
      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.items : []);
      };
      request.onerror = () => reject(request.error);
    });
  }
  
  // Save user data to offline storage
  async saveUserData(key: string, data: any): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    const transaction = this.db.transaction([STORE_NAMES.USER_DATA], 'readwrite');
    const store = transaction.objectStore(STORE_NAMES.USER_DATA);
    
    const userData = {
      key,
      data,
      timestamp: Date.now()
    };
    
    return new Promise((resolve, reject) => {
      const request = store.put(userData);
      request.onsuccess = () => {
        console.log('OfflineStorage: User data saved');
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }
  
  // Get user data from offline storage
  async getUserData(key: string): Promise<any> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    const transaction = this.db.transaction([STORE_NAMES.USER_DATA], 'readonly');
    const store = transaction.objectStore(STORE_NAMES.USER_DATA);
    
    return new Promise((resolve, reject) => {
      const request = store.get(key);
      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.data : null);
      };
      request.onerror = () => reject(request.error);
    });
  }
  
  // Cache a response
  async cacheResponse(url: string, response: any): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    const transaction = this.db.transaction([STORE_NAMES.CACHE], 'readwrite');
    const store = transaction.objectStore(STORE_NAMES.CACHE);
    
    const cacheData = {
      url,
      response,
      timestamp: Date.now()
    };
    
    return new Promise((resolve, reject) => {
      const request = store.put(cacheData);
      request.onsuccess = () => {
        console.log('OfflineStorage: Response cached');
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }
  
  // Get cached response
  async getCachedResponse(url: string): Promise<any> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    const transaction = this.db.transaction([STORE_NAMES.CACHE], 'readonly');
    const store = transaction.objectStore(STORE_NAMES.CACHE);
    
    return new Promise((resolve, reject) => {
      const request = store.get(url);
      request.onsuccess = () => {
        const result = request.result;
        // Check if cache is still valid (less than 1 hour old)
        if (result && (Date.now() - result.timestamp) < 3600000) {
          resolve(result.response);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }
  
  // Clear old cache entries
  async clearOldCache(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000); // 24 hours ago
    
    const transaction = this.db.transaction([STORE_NAMES.CACHE], 'readwrite');
    const store = transaction.objectStore(STORE_NAMES.CACHE);
    const index = store.index('timestamp');
    
    return new Promise((resolve, reject) => {
      const request = index.openCursor(IDBKeyRange.upperBound(oneDayAgo));
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        } else {
          console.log('OfflineStorage: Old cache entries cleared');
          resolve();
        }
      };
      request.onerror = () => reject(request.error);
    });
  }
  
  // Get database size
  async getDatabaseSize(): Promise<number> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    let size = 0;
    
    for (const storeName of Object.values(STORE_NAMES)) {
      if (this.db.objectStoreNames.contains(storeName)) {
        const transaction = this.db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        
        const count = await new Promise<number>((resolve, reject) => {
          const request = store.count();
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        
        // Estimate size (roughly 1KB per entry)
        size += count * 1024;
      }
    }
    
    return size;
  }
  
  // Close database connection
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
      this.isInitialized = false;
      console.log('OfflineStorage: Database connection closed');
    }
  }
}

// Export singleton instance
const offlineStorageService = new OfflineStorageService();
export default offlineStorageService;