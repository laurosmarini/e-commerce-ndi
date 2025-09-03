// Analytics service for collecting and sending behavior data
import behaviorTrackingService, { BehaviorEvent } from './BehaviorTrackingService';

// Analytics service
class AnalyticsService {
  private apiUrl: string;
  private batchSize: number;
  private sendInterval: number;
  private eventQueue: BehaviorEvent[] = [];
  private sendTimer: NodeJS.Timeout | null = null;
  
  constructor(
    apiUrl: string = '/api/analytics',
    batchSize: number = 10,
    sendInterval: number = 5000 // 5 seconds
  ) {
    this.apiUrl = apiUrl;
    this.batchSize = batchSize;
    this.sendInterval = sendInterval;
    
    // Set up periodic sending
    this.setupPeriodicSending();
  }
  
  // Set up periodic sending of events
  private setupPeriodicSending(): void {
    this.sendTimer = setInterval(() => {
      this.sendBatch();
    }, this.sendInterval);
  }
  
  // Add event to queue
  addEvent(event: BehaviorEvent): void {
    this.eventQueue.push(event);
    
    // Send immediately if queue is full
    if (this.eventQueue.length >= this.batchSize) {
      this.sendBatch();
    }
  }
  
  // Send batch of events
  private async sendBatch(): Promise<void> {
    if (this.eventQueue.length === 0) return;
    
    // Get batch of events
    const batch = this.eventQueue.splice(0, this.batchSize);
    
    try {
      // In a real implementation, this would send to a server
      console.log('Sending analytics batch:', batch);
      
      // Send to server
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          events: batch,
          userId: this.getUserId(),
          timestamp: Date.now()
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      console.log('Analytics batch sent successfully');
    } catch (error) {
      console.error('Failed to send analytics batch:', error);
      
      // Add events back to queue for retry
      this.eventQueue.unshift(...batch);
    }
  }
  
  // Get user ID (in a real implementation, this would come from auth system)
  private getUserId(): string {
    // Check for existing user ID in localStorage
    let userId = localStorage.getItem('userId');
    
    if (!userId) {
      // Generate new user ID
      userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('userId', userId);
    }
    
    return userId;
  }
  
  // Send all pending events
  async sendAll(): Promise<void> {
    while (this.eventQueue.length > 0) {
      await this.sendBatch();
    }
  }
  
  // Clean up
  cleanup(): void {
    if (this.sendTimer) {
      clearInterval(this.sendTimer);
    }
    
    // Send any remaining events
    this.sendAll();
  }
}

// Export singleton instance
const analyticsService = new AnalyticsService();
export default analyticsService;