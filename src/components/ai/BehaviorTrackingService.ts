// User behavior tracking service
import { Vector3 } from 'three';
import analyticsService from './AnalyticsService';

// Behavior event types
export type BehaviorEventType = 
  | 'gaze'
  | 'dwell'
  | 'gesture'
  | 'interaction'
  | 'navigation'
  | 'purchase';

// Behavior event interface
export interface BehaviorEvent {
  type: BehaviorEventType;
  timestamp: number;
  data: any;
  userId?: string;
  sessionId: string;
}

// Gaze tracking event
export interface GazeEvent extends BehaviorEvent {
  type: 'gaze';
  data: {
    position: Vector3;
    target: string; // Product ID or UI element
    duration: number; // milliseconds
  };
}

// Dwell time event
export interface DwellEvent extends BehaviorEvent {
  type: 'dwell';
  data: {
    target: string; // Product ID or UI element
    duration: number; // milliseconds
  };
}

// Gesture event
export interface GestureEvent extends BehaviorEvent {
  type: 'gesture';
  data: {
    gesture: string; // Gesture type (e.g., 'pinch', 'swipe')
    confidence: number; // Confidence score (0-1)
    position: Vector3; // Screen position
    target?: string; // Target element if applicable
  };
}

// Interaction event
export interface InteractionEvent extends BehaviorEvent {
  type: 'interaction';
  data: {
    action: string; // Click, hover, drag, etc.
    target: string; // Element ID
    position?: Vector3; // Screen position
    value?: any; // Associated value (e.g., input text, selected option)
  };
}

// Navigation event
export interface NavigationEvent extends BehaviorEvent {
  type: 'navigation';
  data: {
    from: string; // Previous page/route
    to: string; // New page/route
    method: string; // Click, gesture, keyboard, etc.
  };
}

// Purchase event
export interface PurchaseEvent extends BehaviorEvent {
  type: 'purchase';
  data: {
    productId: string;
    quantity: number;
    price: number;
    currency: string;
  };
}

// Behavior tracking service
class BehaviorTrackingService {
  private sessionId: string;
  
  constructor() {
    // Generate session ID
    this.sessionId = this.generateSessionId();
    
    // Set up page visibility tracking
    this.setupPageVisibilityTracking();
    
    // Set up beforeunload listener to save data
    window.addEventListener('beforeunload', () => {
      this.sendAllEvents();
    });
  }
  
  // Generate session ID
  private generateSessionId(): string {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
  
  // Set up page visibility tracking
  private setupPageVisibilityTracking(): void {
    let hidden: string | undefined, visibilityChange: string | undefined;
    
    // Determine the correct visibility change event
    if (typeof document.hidden !== "undefined") {
      hidden = "hidden";
      visibilityChange = "visibilitychange";
    } else if (typeof (document as any).msHidden !== "undefined") {
      hidden = "msHidden";
      visibilityChange = "msvisibilitychange";
    } else if (typeof (document as any).webkitHidden !== "undefined") {
      hidden = "webkitHidden";
      visibilityChange = "webkitvisibilitychange";
    }
    
    // Add event listener
    if (hidden && visibilityChange) {
      document.addEventListener(visibilityChange, () => {
        if (document[hidden as string]) {
          // Page is hidden, send events
          this.sendAllEvents();
        }
      }, false);
    }
  }
  
  // Track gaze event
  trackGaze(position: Vector3, target: string, duration: number): void {
    const event: GazeEvent = {
      type: 'gaze',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      data: {
        position,
        target,
        duration
      }
    };
    
    analyticsService.addEvent(event);
  }
  
  // Track dwell time
  trackDwell(target: string, duration: number): void {
    const event: DwellEvent = {
      type: 'dwell',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      data: {
        target,
        duration
      }
    };
    
    analyticsService.addEvent(event);
  }
  
  // Track gesture
  trackGesture(gesture: string, confidence: number, position: Vector3, target?: string): void {
    const event: GestureEvent = {
      type: 'gesture',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      data: {
        gesture,
        confidence,
        position,
        target
      }
    };
    
    analyticsService.addEvent(event);
  }
  
  // Track interaction
  trackInteraction(action: string, target: string, position?: Vector3, value?: any): void {
    const event: InteractionEvent = {
      type: 'interaction',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      data: {
        action,
        target,
        position,
        value
      }
    };
    
    analyticsService.addEvent(event);
  }
  
  // Track navigation
  trackNavigation(from: string, to: string, method: string): void {
    const event: NavigationEvent = {
      type: 'navigation',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      data: {
        from,
        to,
        method
      }
    };
    
    analyticsService.addEvent(event);
  }
  
  // Track purchase
  trackPurchase(productId: string, quantity: number, price: number, currency: string): void {
    const event: PurchaseEvent = {
      type: 'purchase',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      data: {
        productId,
        quantity,
        price,
        currency
      }
    };
    
    analyticsService.addEvent(event);
  }
  
  // Send all events
  private sendAllEvents(): void {
    analyticsService.sendAll();
  }
  
  // Clean up
  cleanup(): void {
    this.sendAllEvents();
  }
}

// Export singleton instance
const behaviorTrackingService = new BehaviorTrackingService();
export default behaviorTrackingService;