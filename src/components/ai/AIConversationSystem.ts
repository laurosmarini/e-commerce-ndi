// Conversation system for AI assistant
import { Vector3 } from 'three';

// Message types
export type MessageType = 'user' | 'assistant' | 'system';

// Message interface
export interface Message {
  id: string;
  type: MessageType;
  content: string;
  timestamp: number;
  metadata?: {
    productId?: string;
    action?: string;
    confidence?: number;
  };
}

// Conversation state
export type ConversationState = 
  | 'idle'
  | 'listening'
  | 'processing'
  | 'speaking'
  | 'thinking';

// Conversation context
export interface ConversationContext {
  userId: string;
  sessionId: string;
  previousMessages: Message[];
  currentTopic: string;
  userIntent: string;
  entities: string[];
}

// Conversation system
class AIConversationSystem {
  private messages: Message[] = [];
  private state: ConversationState = 'idle';
  private context: ConversationContext;
  private onStateChangeCallback: ((state: ConversationState) => void) | null = null;
  private onMessageCallback: ((message: Message) => void) | null = null;
  
  constructor(userId: string, sessionId: string) {
    this.context = {
      userId,
      sessionId,
      previousMessages: [],
      currentTopic: '',
      userIntent: '',
      entities: []
    };
  }
  
  // Set state change callback
  onStateChange(callback: (state: ConversationState) => void): void {
    this.onStateChangeCallback = callback;
  }
  
  // Set message callback
  onMessage(callback: (message: Message) => void): void {
    this.onMessageCallback = callback;
  }
  
  // Change state
  private setState(newState: ConversationState): void {
    this.state = newState;
    if (this.onStateChangeCallback) {
      this.onStateChangeCallback(newState);
    }
  }
  
  // Add message
  private addMessage(message: Message): void {
    this.messages.push(message);
    this.context.previousMessages.push(message);
    
    // Keep only last 20 messages for context
    if (this.context.previousMessages.length > 20) {
      this.context.previousMessages.shift();
    }
    
    if (this.onMessageCallback) {
      this.onMessageCallback(message);
    }
  }
  
  // Start listening
  startListening(): void {
    this.setState('listening');
  }
  
  // Stop listening
  stopListening(): void {
    this.setState('idle');
  }
  
  // Process user input
  async processUserInput(input: string): Promise<void> {
    this.setState('processing');
    
    // Add user message
    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      type: 'user',
      content: input,
      timestamp: Date.now()
    };
    
    this.addMessage(userMessage);
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate response
    const response = await this.generateResponse(input);
    
    // Add assistant message
    const assistantMessage: Message = {
      id: `msg_${Date.now()}`,
      type: 'assistant',
      content: response,
      timestamp: Date.now()
    };
    
    this.addMessage(assistantMessage);
    this.setState('speaking');
    
    // Return to idle after speaking
    setTimeout(() => {
      this.setState('idle');
    }, 2000);
  }
  
  // Generate response (simplified for demo)
  private async generateResponse(input: string): Promise<string> {
    // Simple keyword matching for demo
    if (input.toLowerCase().includes('hello') || input.toLowerCase().includes('hi')) {
      return "Hello! I'm your AI shopping assistant. How can I help you today?";
    }
    
    if (input.toLowerCase().includes('recommend') || input.toLowerCase().includes('suggest')) {
      return "Based on your preferences, I recommend checking out our latest collection. Would you like to see some specific categories?";
    }
    
    if (input.toLowerCase().includes('help')) {
      return "I can help you find products, provide recommendations, and answer questions about items in our store. What would you like to know?";
    }
    
    if (input.toLowerCase().includes('price') || input.toLowerCase().includes('cost')) {
      return "Prices vary by product. Could you tell me which item you're interested in?";
    }
    
    // Default response
    return "I'm still learning! Could you rephrase that or ask about product recommendations?";
  }
  
  // Handle gesture input
  handleGesture(gesture: string, confidence: number): void {
    // Map gestures to intents
    let intent = '';
    
    switch (gesture) {
      case 'OPEN_HAND':
        intent = 'acknowledge';
        break;
      case 'FIST':
        intent = 'stop';
        break;
      case 'PINCH':
        intent = 'select';
        break;
      case 'SWIPE_LEFT':
        intent = 'previous';
        break;
      case 'SWIPE_RIGHT':
        intent = 'next';
        break;
      default:
        intent = 'unknown';
    }
    
    // Add system message for gesture
    const gestureMessage: Message = {
      id: `gesture_${Date.now()}`,
      type: 'system',
      content: `Gesture detected: ${gesture}`,
      timestamp: Date.now(),
      metadata: {
        action: intent,
        confidence
      }
    };
    
    this.addMessage(gestureMessage);
    
    // Handle specific gestures
    switch (intent) {
      case 'acknowledge':
        this.setState('happy');
        break;
      case 'stop':
        this.setState('idle');
        break;
      case 'select':
        // In a real implementation, this would select a UI element
        console.log('Select gesture detected');
        break;
    }
  }
  
  // Get conversation history
  getHistory(): Message[] {
    return [...this.messages];
  }
  
  // Get current state
  getState(): ConversationState {
    return this.state;
  }
  
  // Clear conversation
  clear(): void {
    this.messages = [];
    this.context.previousMessages = [];
    this.setState('idle');
  }
}

export default AIConversationSystem;