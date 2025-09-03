// Real-time collaboration service
import { io, Socket } from 'socket.io-client';
import networkStatusService, { NetworkStatus } from '../offline/NetworkStatusService';

// User presence status
export type UserPresenceStatus = 'online' | 'away' | 'busy' | 'offline';

// User presence info
export interface UserPresence {
  userId: string;
  username: string;
  status: UserPresenceStatus;
  avatar?: string;
  lastSeen?: number;
  currentRoom?: string;
  currentProduct?: string;
}

// Room info
export interface RoomInfo {
  roomId: string;
  roomName: string;
  hostId: string;
  participants: string[];
  maxParticipants: number;
  isPrivate: boolean;
  password?: string;
  createdAt: number;
}

// Collaboration event types
export type CollaborationEventType = 
  | 'user-joined'
  | 'user-left'
  | 'product-view'
  | 'gesture'
  | 'chat-message'
  | 'cursor-move'
  | 'selection-change'
  | 'room-created'
  | 'room-closed'
  | 'permission-change';

// Collaboration event
export interface CollaborationEvent {
  type: CollaborationEventType;
  roomId: string;
  userId: string;
  timestamp: number;
  data: any;
}

// Chat message
export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  message: string;
  timestamp: number;
  avatar?: string;
}

// Cursor position
export interface CursorPosition {
  userId: string;
  username: string;
  x: number;
  y: number;
  timestamp: number;
}

// Real-time collaboration service
class RealTimeCollaborationService {
  private socket: Socket | null = null;
  private isConnected = false;
  private userId: string | null = null;
  private username: string | null = null;
  private currentRoomId: string | null = null;
  private eventListeners: Map<CollaborationEventType, ((event: CollaborationEvent) => void)[]> = new Map();
  private presenceInterval: NodeJS.Timeout | null = null;
  private cursors: Map<string, CursorPosition> = new Map();
  private chatMessages: ChatMessage[] = [];
  
  constructor() {
    this.initialize();
  }
  
  // Initialize collaboration service
  private initialize(): void {
    // Subscribe to network status changes
    networkStatusService.subscribe((event) => {
      if (event.type === 'status-change') {
        if (event.status === 'online' && this.userId) {
          // Reconnect when coming online
          this.connect(this.userId, this.username || 'Anonymous');
        } else if (event.status === 'offline') {
          // Disconnect when going offline
          this.disconnect();
        }
      }
    });
  }
  
  // Connect to collaboration server
  connect(userId: string, username: string): void {
    if (this.isConnected) {
      console.log('CollaborationService: Already connected');
      return;
    }
    
    this.userId = userId;
    this.username = username;
    
    // In a real implementation, this would connect to a WebSocket server
    // For now, we'll simulate the connection
    console.log('CollaborationService: Connecting to server...');
    
    // Simulate connection delay
    setTimeout(() => {
      this.isConnected = true;
      console.log('CollaborationService: Connected to server');
      
      // Start presence updates
      this.startPresenceUpdates();
      
      // Notify listeners
      this.emitEvent({
        type: 'user-joined',
        roomId: 'global',
        userId: this.userId!,
        timestamp: Date.now(),
        data: {
          username: this.username
        }
      });
    }, 1000);
  }
  
  // Disconnect from collaboration server
  disconnect(): void {
    if (!this.isConnected) {
      console.log('CollaborationService: Not connected');
      return;
    }
    
    console.log('CollaborationService: Disconnecting from server...');
    
    // Stop presence updates
    this.stopPresenceUpdates();
    
    // Clear room
    if (this.currentRoomId) {
      this.leaveRoom(this.currentRoomId);
    }
    
    // Simulate disconnection
    this.isConnected = false;
    this.socket = null;
    
    console.log('CollaborationService: Disconnected from server');
  }
  
  // Start presence updates
  private startPresenceUpdates(): void {
    if (this.presenceInterval) {
      clearInterval(this.presenceInterval);
    }
    
    // Send presence updates every 30 seconds
    this.presenceInterval = setInterval(() => {
      if (this.isConnected && this.userId) {
        // In a real implementation, this would send presence to server
        console.log('CollaborationService: Sending presence update');
      }
    }, 30000);
  }
  
  // Stop presence updates
  private stopPresenceUpdates(): void {
    if (this.presenceInterval) {
      clearInterval(this.presenceInterval);
      this.presenceInterval = null;
    }
  }
  
  // Create room
  async createRoom(roomName: string, isPrivate: boolean = false, password?: string): Promise<string> {
    if (!this.isConnected || !this.userId) {
      throw new Error('Not connected to collaboration service');
    }
    
    // Generate room ID
    const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // In a real implementation, this would send room creation request to server
    console.log(`CollaborationService: Creating room ${roomName}`);
    
    // Simulate room creation
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Join the room
    this.currentRoomId = roomId;
    
    // Notify listeners
    this.emitEvent({
      type: 'room-created',
      roomId,
      userId: this.userId,
      timestamp: Date.now(),
      data: {
        roomName,
        isPrivate,
        password
      }
    });
    
    return roomId;
  }
  
  // Join room
  async joinRoom(roomId: string, password?: string): Promise<boolean> {
    if (!this.isConnected || !this.userId) {
      throw new Error('Not connected to collaboration service');
    }
    
    // In a real implementation, this would send join request to server
    console.log(`CollaborationService: Joining room ${roomId}`);
    
    // Simulate join process
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Set current room
    this.currentRoomId = roomId;
    
    // Notify listeners
    this.emitEvent({
      type: 'user-joined',
      roomId,
      userId: this.userId,
      timestamp: Date.now(),
      data: {
        username: this.username
      }
    });
    
    return true;
  }
  
  // Leave room
  async leaveRoom(roomId: string): Promise<void> {
    if (!this.isConnected || !this.userId) {
      throw new Error('Not connected to collaboration service');
    }
    
    if (this.currentRoomId !== roomId) {
      console.log('CollaborationService: Not in specified room');
      return;
    }
    
    // In a real implementation, this would send leave request to server
    console.log(`CollaborationService: Leaving room ${roomId}`);
    
    // Clear current room
    this.currentRoomId = null;
    
    // Notify listeners
    this.emitEvent({
      type: 'user-left',
      roomId,
      userId: this.userId,
      timestamp: Date.now(),
      data: {
        username: this.username
      }
    });
  }
  
  // Send product view event
  sendProductView(productId: string): void {
    if (!this.isConnected || !this.userId || !this.currentRoomId) {
      return;
    }
    
    // Notify listeners
    this.emitEvent({
      type: 'product-view',
      roomId: this.currentRoomId,
      userId: this.userId,
      timestamp: Date.now(),
      data: {
        productId,
        username: this.username
      }
    });
  }
  
  // Send gesture event
  sendGesture(gestureType: string, data: any): void {
    if (!this.isConnected || !this.userId || !this.currentRoomId) {
      return;
    }
    
    // Notify listeners
    this.emitEvent({
      type: 'gesture',
      roomId: this.currentRoomId,
      userId: this.userId,
      timestamp: Date.now(),
      data: {
        gestureType,
        ...data,
        username: this.username
      }
    });
  }
  
  // Send cursor position
  sendCursorPosition(x: number, y: number): void {
    if (!this.isConnected || !this.userId || !this.currentRoomId) {
      return;
    }
    
    const cursor: CursorPosition = {
      userId: this.userId,
      username: this.username || 'Anonymous',
      x,
      y,
      timestamp: Date.now()
    };
    
    // Update local cursor cache
    this.cursors.set(this.userId, cursor);
    
    // Notify listeners
    this.emitEvent({
      type: 'cursor-move',
      roomId: this.currentRoomId,
      userId: this.userId,
      timestamp: Date.now(),
      data: cursor
    });
  }
  
  // Send chat message
  sendChatMessage(message: string): void {
    if (!this.isConnected || !this.userId || !this.currentRoomId) {
      return;
    }
    
    const chatMessage: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: this.userId,
      username: this.username || 'Anonymous',
      message,
      timestamp: Date.now(),
      avatar: undefined // In a real implementation, this would be user avatar
    };
    
    // Add to local message cache
    this.chatMessages.push(chatMessage);
    
    // Keep only last 100 messages
    if (this.chatMessages.length > 100) {
      this.chatMessages.shift();
    }
    
    // Notify listeners
    this.emitEvent({
      type: 'chat-message',
      roomId: this.currentRoomId,
      userId: this.userId,
      timestamp: Date.now(),
      data: chatMessage
    });
  }
  
  // Get chat messages
  getChatMessages(): ChatMessage[] {
    return [...this.chatMessages];
  }
  
  // Get user cursors
  getCursors(): CursorPosition[] {
    return Array.from(this.cursors.values());
  }
  
  // Get room participants
  async getRoomParticipants(roomId: string): Promise<UserPresence[]> {
    // In a real implementation, this would fetch participants from server
    // For now, we'll return mock data
    
    return [
      {
        userId: this.userId || 'user1',
        username: this.username || 'You',
        status: 'online',
        lastSeen: Date.now()
      },
      {
        userId: 'user2',
        username: 'Friend 1',
        status: 'online',
        lastSeen: Date.now()
      },
      {
        userId: 'user3',
        username: 'Friend 2',
        status: 'away',
        lastSeen: Date.now() - 300000 // 5 minutes ago
      }
    ];
  }
  
  // Get room info
  async getRoomInfo(roomId: string): Promise<RoomInfo> {
    // In a real implementation, this would fetch room info from server
    // For now, we'll return mock data
    
    const participants = await this.getRoomParticipants(roomId);
    
    return {
      roomId,
      roomName: 'Virtual Showroom',
      hostId: this.userId || 'host',
      participants: participants.map(p => p.userId),
      maxParticipants: 10,
      isPrivate: false,
      createdAt: Date.now() - 3600000 // 1 hour ago
    };
  }
  
  // Subscribe to collaboration events
  subscribe(eventType: CollaborationEventType, callback: (event: CollaborationEvent) => void): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, []);
    }
    
    this.eventListeners.get(eventType)?.push(callback);
  }
  
  // Unsubscribe from collaboration events
  unsubscribe(eventType: CollaborationEventType, callback: (event: CollaborationEvent) => void): void {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }
  
  // Emit event to listeners
  private emitEvent(event: CollaborationEvent): void {
    const listeners = this.eventListeners.get(event.type);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(event);
        } catch (error) {
          console.error('CollaborationService: Error in event callback', error);
        }
      });
    }
  }
  
  // Check if connected
  isConnectedToServer(): boolean {
    return this.isConnected;
  }
  
  // Get current room ID
  getCurrentRoomId(): string | null {
    return this.currentRoomId;
  }
  
  // Clean up
  destroy(): void {
    this.disconnect();
    this.stopPresenceUpdates();
    this.eventListeners.clear();
    this.cursors.clear();
    this.chatMessages = [];
  }
}

// Export singleton instance
const realTimeCollaborationService = new RealTimeCollaborationService();
export default realTimeCollaborationService;