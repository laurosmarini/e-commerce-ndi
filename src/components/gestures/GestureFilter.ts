// Gesture filtering utilities to improve reliability

// Moving average filter for smoothing gesture data
export class MovingAverageFilter {
  private windowSize: number;
  private values: number[];
  
  constructor(windowSize: number = 5) {
    this.windowSize = windowSize;
    this.values = [];
  }
  
  addValue(value: number): number {
    this.values.push(value);
    
    // Maintain window size
    if (this.values.length > this.windowSize) {
      this.values.shift();
    }
    
    // Calculate average
    const sum = this.values.reduce((acc, val) => acc + val, 0);
    return sum / this.values.length;
  }
  
  reset(): void {
    this.values = [];
  }
}

// Debounce filter to prevent rapid gesture switching
export class DebounceFilter {
  private lastGesture: string;
  private lastTime: number;
  private debounceTime: number;
  
  constructor(debounceTime: number = 300) {
    this.debounceTime = debounceTime;
    this.lastGesture = '';
    this.lastTime = 0;
  }
  
  shouldProcess(gesture: string): boolean {
    const now = Date.now();
    
    // If it's a new gesture or enough time has passed
    if (gesture !== this.lastGesture || (now - this.lastTime) > this.debounceTime) {
      this.lastGesture = gesture;
      this.lastTime = now;
      return true;
    }
    
    return false;
  }
}

// Confidence threshold filter
export class ConfidenceFilter {
  private threshold: number;
  
  constructor(threshold: number = 0.8) {
    this.threshold = threshold;
  }
  
  isValid(confidence: number): boolean {
    return confidence >= this.threshold;
  }
}

// Gesture history tracker
export class GestureHistory {
  private history: string[];
  private maxSize: number;
  
  constructor(maxSize: number = 10) {
    this.history = [];
    this.maxSize = maxSize;
  }
  
  add(gesture: string): void {
    this.history.push(gesture);
    
    // Maintain max size
    if (this.history.length > this.maxSize) {
      this.history.shift();
    }
  }
  
  getLast(): string {
    return this.history.length > 0 ? this.history[this.history.length - 1] : '';
  }
  
  // Get most frequent gesture in history
  getMostFrequent(): string {
    if (this.history.length === 0) return '';
    
    const frequency: { [key: string]: number } = {};
    
    this.history.forEach(gesture => {
      frequency[gesture] = (frequency[gesture] || 0) + 1;
    });
    
    let maxCount = 0;
    let mostFrequent = '';
    
    Object.entries(frequency).forEach(([gesture, count]) => {
      if (count > maxCount) {
        maxCount = count;
        mostFrequent = gesture;
      }
    });
    
    return mostFrequent;
  }
  
  reset(): void {
    this.history = [];
  }
}

// Combined gesture filter
export class GestureFilter {
  private movingAverage: MovingAverageFilter;
  private debounce: DebounceFilter;
  private confidence: ConfidenceFilter;
  private history: GestureHistory;
  
  constructor() {
    this.movingAverage = new MovingAverageFilter(3);
    this.debounce = new DebounceFilter(200);
    this.confidence = new ConfidenceFilter(0.7);
    this.history = new GestureHistory(5);
  }
  
  process(gesture: string, confidence: number): { gesture: string; confidence: number } | null {
    // Apply confidence filter
    if (!this.confidence.isValid(confidence)) {
      return null;
    }
    
    // Apply moving average to confidence
    const smoothedConfidence = this.movingAverage.addValue(confidence);
    
    // Add to history
    this.history.add(gesture);
    
    // Get most frequent gesture from history
    const stableGesture = this.history.getMostFrequent();
    
    // Apply debounce filter
    if (this.debounce.shouldProcess(stableGesture)) {
      return {
        gesture: stableGesture,
        confidence: smoothedConfidence
      };
    }
    
    return null;
  }
  
  reset(): void {
    this.movingAverage.reset();
    this.history.reset();
  }
}