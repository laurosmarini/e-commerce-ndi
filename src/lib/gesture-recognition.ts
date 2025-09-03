// Mock gesture recognition module for development
// This will be replaced with actual WASM gesture recognition module later

export class GestureRecognizer {
  private confidenceThreshold: number;

  constructor(confidenceThreshold: number) {
    this.confidenceThreshold = confidenceThreshold;
  }

  get_confidence_threshold(): number {
    return this.confidenceThreshold;
  }

  recognize_gesture(landmarks: number[]): string {
    console.log('Mock: Recognizing gesture with landmarks:', landmarks.length);
    
    // Mock gesture recognition logic
    const gestures = ['open_hand', 'closed_fist', 'pointing', 'pinch', 'thumbs_up'];
    const randomGesture = gestures[Math.floor(Math.random() * gestures.length)];
    
    return randomGesture;
  }
}

export const init = async (): Promise<void> => {
  console.log('Mock: Initializing gesture recognition WASM module');
  // Simulate async initialization
  await new Promise(resolve => setTimeout(resolve, 100));
  console.log('Mock: Gesture recognition module initialized');
};

export default {
  init,
  GestureRecognizer
};
