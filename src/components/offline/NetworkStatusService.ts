// Network status service
import offlineStorageService from './OfflineStorageService';
import productManagementService, { Product } from '../ecommerce/ProductManagementService';
import shoppingCartService, { CartItem } from '../ecommerce/ShoppingCartService';

// Network status
export type NetworkStatus = 'online' | 'offline' | 'connecting' | 'reconnecting';

// Sync status
export type SyncStatus = 'idle' | 'syncing' | 'completed' | 'failed';

// Network event
export interface NetworkEvent {
  type: 'status-change' | 'sync-start' | 'sync-complete' | 'sync-error';
  status?: NetworkStatus;
  syncStatus?: SyncStatus;
  error?: string;
  timestamp: number;
}

// Network status service
class NetworkStatusService {
  private status: NetworkStatus = 'connecting';
  private syncStatus: SyncStatus = 'idle';
  private eventListeners: ((event: NetworkEvent) => void)[] = [];
  private syncInterval: NodeJS.Timeout | null = null;
  private userId: string | null = null;
  
  constructor() {
    this.initialize();
  }
  
  // Initialize network status service
  private initialize(): void {
    // Check initial network status
    this.updateNetworkStatus(navigator.onLine ? 'online' : 'offline');
    
    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.handleOnline();
    });
    
    window.addEventListener('offline', () => {
      this.handleOffline();
    });
    
    // Listen for service worker messages
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'ONLINE_STATUS') {
          this.updateNetworkStatus(event.data.isOnline ? 'online' : 'offline');
        }
      });
    }
    
    // Start periodic sync
    this.startSyncInterval();
  }
  
  // Handle online event
  private async handleOnline(): Promise<void> {
    console.log('NetworkStatus: Browser went online');
    this.updateNetworkStatus('online');
    
    // Attempt to sync data
    await this.syncData();
  }
  
  // Handle offline event
  private handleOffline(): void {
    console.log('NetworkStatus: Browser went offline');
    this.updateNetworkStatus('offline');
  }
  
  // Update network status
  private updateNetworkStatus(status: NetworkStatus): void {
    this.status = status;
    this.notifyListeners({
      type: 'status-change',
      status,
      timestamp: Date.now()
    });
  }
  
  // Get current network status
  getStatus(): NetworkStatus {
    return this.status;
  }
  
  // Get sync status
  getSyncStatus(): SyncStatus {
    return this.syncStatus;
  }
  
  // Set user ID for syncing
  setUserId(userId: string): void {
    this.userId = userId;
  }
  
  // Start periodic sync
  private startSyncInterval(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
    
    // Sync every 5 minutes when online
    this.syncInterval = setInterval(() => {
      if (this.status === 'online') {
        this.syncData();
      }
    }, 5 * 60 * 1000); // 5 minutes
  }
  
  // Sync data with server
  async syncData(): Promise<void> {
    if (this.syncStatus === 'syncing') {
      console.log('NetworkStatus: Sync already in progress');
      return;
    }
    
    if (!this.userId) {
      console.log('NetworkStatus: No user ID set, skipping sync');
      return;
    }
    
    console.log('NetworkStatus: Starting data sync');
    this.syncStatus = 'syncing';
    this.notifyListeners({
      type: 'sync-start',
      syncStatus: 'syncing',
      timestamp: Date.now()
    });
    
    try {
      // Sync cart data
      await this.syncCart();
      
      // Sync user preferences
      await this.syncUserPreferences();
      
      // Sync browsing history
      await this.syncBrowsingHistory();
      
      console.log('NetworkStatus: Data sync completed');
      this.syncStatus = 'completed';
      this.notifyListeners({
        type: 'sync-complete',
        syncStatus: 'completed',
        timestamp: Date.now()
      });
    } catch (error) {
      console.error('NetworkStatus: Data sync failed', error);
      this.syncStatus = 'failed';
      this.notifyListeners({
        type: 'sync-error',
        syncStatus: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: Date.now()
      });
    }
  }
  
  // Sync cart data
  private async syncCart(): Promise<void> {
    if (!this.userId) return;
    
    console.log('NetworkStatus: Syncing cart data');
    
    // In a real implementation, this would:
    // 1. Get local cart items
    // 2. Compare with server cart
    // 3. Resolve conflicts
    // 4. Update both local and server
    
    try {
      const localItems = shoppingCartService.getItems(this.userId);
      
      // For demo purposes, we'll just save to offline storage
      await offlineStorageService.saveCart(this.userId, localItems);
      
      console.log(`NetworkStatus: Synced ${localItems.length} cart items`);
    } catch (error) {
      console.error('NetworkStatus: Failed to sync cart', error);
      throw error;
    }
  }
  
  // Sync user preferences
  private async syncUserPreferences(): Promise<void> {
    console.log('NetworkStatus: Syncing user preferences');
    
    // In a real implementation, this would:
    // 1. Get local user preferences
    // 2. Compare with server preferences
    // 3. Resolve conflicts
    // 4. Update both local and server
    
    try {
      // For demo purposes, we'll just save to offline storage
      const preferences = {
        theme: 'dark',
        language: 'en',
        notifications: true
      };
      
      await offlineStorageService.saveUserData('preferences', preferences);
      
      console.log('NetworkStatus: Synced user preferences');
    } catch (error) {
      console.error('NetworkStatus: Failed to sync user preferences', error);
      throw error;
    }
  }
  
  // Sync browsing history
  private async syncBrowsingHistory(): Promise<void> {
    console.log('NetworkStatus: Syncing browsing history');
    
    // In a real implementation, this would:
    // 1. Get local browsing history
    // 2. Compare with server history
    // 3. Resolve conflicts
    // 4. Update both local and server
    
    try {
      // For demo purposes, we'll just save to offline storage
      const history = {
        lastViewedProducts: [],
        searchQueries: [],
        categoriesVisited: []
      };
      
      await offlineStorageService.saveUserData('browsingHistory', history);
      
      console.log('NetworkStatus: Synced browsing history');
    } catch (error) {
      console.error('NetworkStatus: Failed to sync browsing history', error);
      throw error;
    }
  }
  
  // Load offline data
  async loadOfflineData(): Promise<void> {
    console.log('NetworkStatus: Loading offline data');
    
    try {
      // Load products
      const products = await offlineStorageService.getProducts();
      if (products.length > 0) {
        console.log(`NetworkStatus: Loaded ${products.length} products from offline storage`);
        // In a real implementation, this would update the product management service
      }
      
      // Load user data
      if (this.userId) {
        const cartItems = await offlineStorageService.getCart(this.userId);
        if (cartItems.length > 0) {
          console.log(`NetworkStatus: Loaded ${cartItems.length} cart items from offline storage`);
          // In a real implementation, this would update the shopping cart service
        }
      }
      
      console.log('NetworkStatus: Offline data loaded successfully');
    } catch (error) {
      console.error('NetworkStatus: Failed to load offline data', error);
    }
  }
  
  // Cache products for offline use
  async cacheProducts(products: Product[]): Promise<void> {
    console.log(`NetworkStatus: Caching ${products.length} products for offline use`);
    
    try {
      await offlineStorageService.saveProducts(products);
      console.log('NetworkStatus: Products cached successfully');
    } catch (error) {
      console.error('NetworkStatus: Failed to cache products', error);
      throw error;
    }
  }
  
  // Subscribe to network events
  subscribe(callback: (event: NetworkEvent) => void): void {
    this.eventListeners.push(callback);
  }
  
  // Unsubscribe from network events
  unsubscribe(callback: (event: NetworkEvent) => void): void {
    const index = this.eventListeners.indexOf(callback);
    if (index > -1) {
      this.eventListeners.splice(index, 1);
    }
  }
  
  // Notify listeners of network events
  private notifyListeners(event: NetworkEvent): void {
    this.eventListeners.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error('NetworkStatus: Error in event callback', error);
      }
    });
  }
  
  // Check if connected to network
  isConnected(): boolean {
    return this.status === 'online';
  }
  
  // Check if syncing data
  isSyncing(): boolean {
    return this.syncStatus === 'syncing';
  }
  
  // Force sync
  forceSync(): void {
    if (this.status === 'online') {
      this.syncData();
    } else {
      console.log('NetworkStatus: Cannot sync while offline');
    }
  }
  
  // Clean up
  destroy(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
    
    this.eventListeners = [];
  }
}

// Export singleton instance
const networkStatusService = new NetworkStatusService();
export default networkStatusService;