import { create } from 'zustand';

export interface AIRecommendation {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  confidence: number;
  reason: string;
  type: 'collaborative' | 'content-based' | 'real-time';
}

export interface AIConversation {
  id: string;
  message: string;
  timestamp: Date;
  isUser: boolean;
  intent?: string;
  entities?: string[];
}

export interface AIAssistant {
  isVisible: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  currentMessage: string;
  personality: 'helpful' | 'enthusiastic' | 'professional';
  avatarState: 'idle' | 'listening' | 'speaking' | 'thinking';
}

interface AIState {
  recommendations: AIRecommendation[];
  conversation: AIConversation[];
  assistant: AIAssistant;
  userBehavior: {
    gazeTracking: boolean;
    dwellTime: Record<string, number>;
    gesturePatterns: Record<string, number>;
    searchHistory: string[];
  };
  
  // Actions
  addRecommendation: (recommendation: AIRecommendation) => void;
  clearRecommendations: () => void;
  addConversationMessage: (message: string, isUser: boolean) => void;
  clearConversation: () => void;
  toggleAssistant: () => void;
  setAssistantListening: (listening: boolean) => void;
  setAssistantSpeaking: (speaking: boolean) => void;
  setAssistantMessage: (message: string) => void;
  setAssistantPersonality: (personality: AIAssistant['personality']) => void;
  setAssistantAvatarState: (state: AIAssistant['avatarState']) => void;
  updateUserBehavior: (behavior: Partial<AIState['userBehavior']>) => void;
  trackDwellTime: (productId: string, time: number) => void;
  trackGesture: (gesture: string) => void;
  addSearchQuery: (query: string) => void;
}

export const useAIStore = create<AIState>((set, get) => ({
  recommendations: [],
  conversation: [],
  assistant: {
    isVisible: false,
    isListening: false,
    isSpeaking: false,
    currentMessage: '',
    personality: 'helpful',
    avatarState: 'idle',
  },
  userBehavior: {
    gazeTracking: false,
    dwellTime: {},
    gesturePatterns: {},
    searchHistory: [],
  },

  addRecommendation: (recommendation) => {
    set((state) => ({
      recommendations: [...state.recommendations, recommendation],
    }));
  },

  clearRecommendations: () => {
    set({ recommendations: [] });
  },

  addConversationMessage: (message, isUser) => {
    const conversationMessage: AIConversation = {
      id: Date.now().toString(),
      message,
      timestamp: new Date(),
      isUser,
    };

    set((state) => ({
      conversation: [...state.conversation, conversationMessage],
    }));
  },

  clearConversation: () => {
    set({ conversation: [] });
  },

  toggleAssistant: () => {
    set((state) => ({
      assistant: {
        ...state.assistant,
        isVisible: !state.assistant.isVisible,
      },
    }));
  },

  setAssistantListening: (listening) => {
    set((state) => ({
      assistant: {
        ...state.assistant,
        isListening: listening,
        avatarState: listening ? 'listening' : 'idle',
      },
    }));
  },

  setAssistantSpeaking: (speaking) => {
    set((state) => ({
      assistant: {
        ...state.assistant,
        isSpeaking: speaking,
        avatarState: speaking ? 'speaking' : 'idle',
      },
    }));
  },

  setAssistantMessage: (message) => {
    set((state) => ({
      assistant: {
        ...state.assistant,
        currentMessage: message,
      },
    }));
  },

  setAssistantPersonality: (personality) => {
    set((state) => ({
      assistant: {
        ...state.assistant,
        personality,
      },
    }));
  },

  setAssistantAvatarState: (avatarState) => {
    set((state) => ({
      assistant: {
        ...state.assistant,
        avatarState,
      },
    }));
  },

  updateUserBehavior: (behavior) => {
    set((state) => ({
      userBehavior: {
        ...state.userBehavior,
        ...behavior,
      },
    }));
  },

  trackDwellTime: (productId, time) => {
    set((state) => ({
      userBehavior: {
        ...state.userBehavior,
        dwellTime: {
          ...state.userBehavior.dwellTime,
          [productId]: (state.userBehavior.dwellTime[productId] || 0) + time,
        },
      },
    }));
  },

  trackGesture: (gesture) => {
    set((state) => ({
      userBehavior: {
        ...state.userBehavior,
        gesturePatterns: {
          ...state.userBehavior.gesturePatterns,
          [gesture]: (state.userBehavior.gesturePatterns[gesture] || 0) + 1,
        },
      },
    }));
  },

  addSearchQuery: (query) => {
    set((state) => ({
      userBehavior: {
        ...state.userBehavior,
        searchHistory: [...state.userBehavior.searchHistory, query],
      },
    }));
  },
}));
