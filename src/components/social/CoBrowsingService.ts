// Co-browsing service
import realTimeCollaborationService, { 
  CollaborationEvent, 
  UserPresence 
} from './RealTimeCollaborationService';
import productManagementService, { Product } from '../ecommerce/ProductManagementService';

// Browsing state
export interface BrowsingState {
  currentPage: string;
  currentProduct?: string;
  scrollPosition: number;
  viewport: {
    width: number;
    height: number;
  };
  timestamp: number;
}

// Co-browsing event types
export type CoBrowsingEventType = 
  | 'page-navigate'
  | 'product-select'
  | 'scroll-change'
  | 'viewport-resize'
  | 'user-sync';

// Co-browsing event
export interface CoBrowsingEvent {
  type: CoBrowsingEventType;
  userId: string;
  roomId: string;
  timestamp: number;
  data: any;
}

// Co-browsing service
class CoBrowsingService {
  private currentRoomId: string | null = null;
  private userId: string | null = null;
  private browsingStates: Map<string, BrowsingState> = new Map();
  private eventListeners: Map<CoBrowsingEventType, ((event: CoBrowsingEvent) => void)[]> = new Map();
  private syncInterval: NodeJS.Timeout | null = null;
  
  constructor() {
    this.initialize();
  }
  
  // Initialize co-browsing service
  private initialize(): void {
    // Subscribe to collaboration events
    realTimeCollaborationService.subscribe('user-joined', this.handleUserJoined.bind(this));
    realTimeCollaborationService.subscribe('user-left', this.handleUserLeft.bind(this));
    realTimeCollaborationService.subscribe('product-view', this.handleProductView.bind(this));
    
    // Start periodic sync
    this.startSyncInterval();
  }
  
  // Join room for co-browsing
  async joinRoom(roomId: string, userId: string): Promise<void> {
    this.currentRoomId = roomId;
    this.userId = userId;
    
    console.log(`CoBrowsingService: Joined room ${roomId}`);
    
    // Initialize browsing state
    this.browsingStates.set(userId, {
      currentPage: window.location.pathname,
      scrollPosition: window.scrollY,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      },
      timestamp: Date.now()
    });
    
    // Subscribe to window events
    window.addEventListener('popstate', this.handlePopState.bind(this));
    window.addEventListener('scroll', this.handleScroll.bind(this));
    window.addEventListener('resize', this.handleResize.bind(this));
  }
  
  // Leave room
  async leaveRoom(roomId: string): Promise<void> {
    if (this.currentRoomId !== roomId) {
      return;
    }
    
    console.log(`CoBrowsingService: Left room ${roomId}`);
    
    // Clean up
    this.currentRoomId = null;
    this.userId = null;
    this.browsingStates.clear();
    
    // Remove event listeners
    window.removeEventListener('popstate', this.handlePopState.bind(this));
    window.removeEventListener('scroll', this.handleScroll.bind(this));
    window.removeEventListener('resize', this.handleResize.bind(this));
  }
  
  // Handle user joined
  private handleUserJoined(event: CollaborationEvent): void {
    console.log('CoBrowsingService: User joined', event);
    
    // Request sync from new user
    this.requestSync(event.userId);
  }
  
  // Handle user left
  private handleUserLeft(event: CollaborationEvent): void {
    console.log('CoBrowsingService: User left', event);
    
    // Remove user's browsing state
    this.browsingStates.delete(event.userId);
  }
  
  // Handle product view
  private handleProductView(event: CollaborationEvent): void {
    console.log('CoBrowsingService: Product view', event);
    
    // Update user's browsing state
    const state = this.browsingStates.get(event.userId);
    if (state) {
      state.currentProduct = event.data.productId;
      state.timestamp = Date.now();
    }
    
    // Notify event listeners
    this.emitEvent({
      type: 'product-select',
      userId: event.userId,
      roomId: event.roomId,
      timestamp: Date.now(),
      data: {
        productId: event.data.productId,
        productName: event.data.username
      }
    });
  }
  
  // Handle popstate (navigation)
  private handlePopState(event: PopStateEvent): void {
    if (!this.currentRoomId || !this.userId) return;
    
    console.log('CoBrowsingService: Page navigation');
    
    // Update browsing state
    const state = this.browsingStates.get(this.userId);
    if (state) {
      state.currentPage = window.location.pathname;
      state.timestamp = Date.now();
    }
    
    // Notify other users
    this.emitEvent({
      type: 'page-navigate',
      userId: this.userId,
      roomId: this.currentRoomId,
      timestamp: Date.now(),
      data: {
        url: window.location.pathname,
        title: document.title
      }
    });
  }
  
  // Handle scroll
  private handleScroll(event: Event): void {
    if (!this.currentRoomId || !this.userId) return;
    
    // Throttle scroll events to 100ms
    if (this.scrollThrottleTimeout) {
      clearTimeout(this.scrollThrottleTimeout);
    }
    
    this.scrollThrottleTimeout = setTimeout(() => {
      const scrollPosition = window.scrollY;
      
      // Update browsing state
      const state = this.browsingStates.get(this.userId!);
      if (state) {
        state.scrollPosition = scrollPosition;
        state.timestamp = Date.now();
      }
      
      // Notify other users
      this.emitEvent({
        type: 'scroll-change',
        userId: this.userId!,
        roomId: this.currentRoomId!,
        timestamp: Date.now(),
        data: {
          scrollPosition
        }
      });
    }, 100);
  }
  
  private scrollThrottleTimeout: NodeJS.Timeout | null = null;
  
  // Handle resize
  private handleResize(event: UIEvent): void {
    if (!this.currentRoomId || !this.userId) return;
    
    console.log('CoBrowsingService: Viewport resize');
    
    // Update browsing state
    const state = this.browsingStates.get(this.userId);
    if (state) {
      state.viewport = {
        width: window.innerWidth,
        height: window.innerHeight
      };
      state.timestamp = Date.now();
    }
    
    // Notify other users
    this.emitEvent({
      type: 'viewport-resize',
      userId: this.userId,
      roomId: this.currentRoomId,
      timestamp: Date.now(),
      data: {
        width: window.innerWidth,
        height: window.innerHeight
      }
    });
  }
  
  // Navigate to page
  navigateToPage(url: string): void {
    if (!this.currentRoomId || !this.userId) return;
    
    console.log(`CoBrowsingService: Navigating to ${url}`);
    
    // Update browsing state
    const state = this.browsingStates.get(this.userId);
    if (state) {
      state.currentPage = url;
      state.timestamp = Date.now();
    }
    
    // Navigate
    window.history.pushState({}, '', url);
    
    // Notify other users
    this.emitEvent({
      type: 'page-navigate',
      userId: this.userId,
      roomId: this.currentRoomId,
      timestamp: Date.now(),
      data: {
        url,
        title: document.title
      }
    });
  }
  
  // Select product
  selectProduct(productId: string): void {
    if (!this.currentRoomId || !this.userId) return;
    
    console.log(`CoBrowsingService: Selecting product ${productId}`);
    
    // Update browsing state
    const state = this.browsingStates.get(this.userId);
    if (state) {
      state.currentProduct = productId;
      state.timestamp = Date.now();
    }
    
    // Get product details
    const product = productManagementService.getProduct(productId);
    
    // Notify other users
    this.emitEvent({
      type: 'product-select',
      userId: this.userId,
      roomId: this.currentRoomId,
      timestamp: Date.now(),
      data: {
        productId,
        productName: product?.name || 'Unknown Product'
      }
    });
  }
  
  // Scroll to position
  scrollToPosition(position: number): void {
    if (!this.currentRoomId || !this.userId) return;
    
    console.log(`CoBrowsingService: Scrolling to ${position}`);
    
    // Update browsing state
    const state = this.browsingStates.get(this.userId);
    if (state) {
      state.scrollPosition = position;
      state.timestamp = Date.now();
    }
    
    // Scroll
    window.scrollTo(0, position);
    
    // Notify other users
    this.emitEvent({
      type: 'scroll-change',
      userId: this.userId,
      roomId: this.currentRoomId,
      timestamp: Date.now(),
      data: {
        scrollPosition: position
      }
    });
  }
  
  // Resize viewport
  resizeViewport(width: number, height: number): void {
    if (!this.currentRoomId || !this.userId) return;
    
    console.log(`CoBrowsingService: Resizing viewport to ${width}x${height}`);
    
    // Update browsing state
    const state = this.browsingStates.get(this.userId);
    if (state) {
      state.viewport = { width, height };
      state.timestamp = Date.now();
    }
    
    // Note: We can't actually resize the browser window from JavaScript
    // This is just for tracking purposes
    
    // Notify other users
    this.emitEvent({
      type: 'viewport-resize',
      userId: this.userId,
      roomId: this.currentRoomId,
      timestamp: Date.now(),
      data: {
        width,
        height
      }
    });
  }
  
  // Get user browsing state
  getUserState(userId: string): BrowsingState | undefined {
    return this.browsingStates.get(userId);
  }
  
  // Get all user browsing states
  getAllUserStates(): Map<string, BrowsingState> {
    return new Map(this.browsingStates);
  }
  
  // Request sync from user
  private requestSync(userId: string): void {
    if (!this.currentRoomId) return;
    
    console.log(`CoBrowsingService: Requesting sync from ${userId}`);
    
    // In a real implementation, this would send a sync request to the user
    // For now, we'll just emit a sync event
    this.emitEvent({
      type: 'user-sync',
      userId,
      roomId: this.currentRoomId,
      timestamp: Date.now(),
      data: {
        requestingUserId: this.userId
      }
    });
  }
  
  // Handle sync request
  private handleSyncRequest(event: CollaborationEvent): void {
    if (!this.currentRoomId || !this.userId) return;
    
    console.log('CoBrowsingService: Handling sync request', event);
    
    // Send current browsing state
    const state = this.browsingStates.get(this.userId);
    if (state) {
      // In a real implementation, this would send the state to the requesting user
      // For now, we'll just log it
      console.log('CoBrowsingService: Sending browsing state', state);
    }
  }
  
  // Start sync interval
  private startSyncInterval(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
    
    // Send periodic sync updates every 5 seconds
    this.syncInterval = setInterval(() => {
      if (this.currentRoomId && this.userId) {
        this.sendSyncUpdate();
      }
    }, 5000);
  }
  
  // Send sync update
  private sendSyncUpdate(): void {
    if (!this.currentRoomId || !this.userId) return;
    
    const state = this.browsingStates.get(this.userId);
    if (state) {
      state.timestamp = Date.now();
      
      // In a real implementation, this would send the state to the server
      // For now, we'll just log it
      console.log('CoBrowsingService: Sending sync update', state);
    }
  }
  
  // Subscribe to co-browsing events
  subscribe(eventType: CoBrowsingEventType, callback: (event: CoBrowsingEvent) => void): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, []);
    }
    
    this.eventListeners.get(eventType)?.push(callback);
  }
  
  // Unsubscribe from co-browsing events
  unsubscribe(eventType: CoBrowsingEventType, callback: (event: CoBrowsingEvent) => void): void {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }
  
  // Emit event to listeners
  private emitEvent(event: CoBrowsingEvent): void {
    const listeners = this.eventListeners.get(event.type);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(event);
        } catch (error) {
          console.error('CoBrowsingService: Error in event callback', error);
        }
      });
    }
  }
  
  // Clean up
  destroy(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
    
    this.eventListeners.clear();
    this.browsingStates.clear();
    
    // Remove event listeners
    window.removeEventListener('popstate', this.handlePopState.bind(this));
    window.removeEventListener('scroll', this.handleScroll.bind(this));
    window.removeEventListener('resize', this.handleResize.bind(this));
  }
}

// Export singleton instance
const coBrowsingService = new CoBrowsingService();
export default coBrowsingService;