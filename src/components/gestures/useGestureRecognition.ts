import { useState, useEffect, useRef } from 'react';
import { Hands, HAND_CONNECTIONS } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';
import { GestureFilter } from './GestureFilter';

// Gesture types
export type GestureType = 
  | 'OPEN_HAND'
  | 'FIST'
  | 'PINCH'
  | 'SWIPE_LEFT'
  | 'SWIPE_RIGHT'
  | 'SWIPE_UP'
  | 'SWIPE_DOWN'
  | 'UNKNOWN';

// Gesture result interface
export interface GestureResult {
  type: GestureType;
  confidence: number;
  landmarks?: any;
}

// Hook options
interface UseGestureRecognitionOptions {
  onGestureDetected?: (gesture: GestureResult) => void;
  minConfidence?: number;
}

// Hook return type
interface UseGestureRecognitionReturn {
  isRunning: boolean;
  start: () => void;
  stop: () => void;
  error: string | null;
}

const useGestureRecognition = (options: UseGestureRecognitionOptions = {}): UseGestureRecognitionReturn => {
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const handsRef = useRef<Hands | null>(null);
  const cameraRef = useRef<Camera | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const filterRef = useRef<GestureFilter>(new GestureFilter());
  
  const { onGestureDetected, minConfidence = 0.8 } = options;
  
  // Initialize MediaPipe Hands
  useEffect(() => {
    const initialize = async () => {
      try {
        // Create Hands instance
        const hands = new Hands({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          }
        });
        
        // Configure Hands
        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: minConfidence,
          minTrackingConfidence: minConfidence
        });
        
        // Set results callback
        hands.onResults((results) => {
          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            // Process landmarks to detect gestures
            const rawGesture = detectGesture(results.multiHandLandmarks[0]);
            
            // Apply filtering
            const filteredResult = filterRef.current.process(rawGesture.type, rawGesture.confidence);
            
            if (filteredResult && onGestureDetected) {
              onGestureDetected({
                type: filteredResult.gesture as GestureType,
                confidence: filteredResult.confidence,
                landmarks: rawGesture.landmarks
              });
            }
          }
        });
        
        handsRef.current = hands;
      } catch (err) {
        setError('Failed to initialize MediaPipe Hands');
        console.error('Error initializing MediaPipe Hands:', err);
      }
    };
    
    initialize();
    
    // Cleanup
    return () => {
      if (handsRef.current) {
        handsRef.current.close();
      }
      if (cameraRef.current) {
        cameraRef.current.stop();
      }
    };
  }, [minConfidence, onGestureDetected]);
  
  // Simple gesture detection algorithm
  const detectGesture = (landmarks: any[]): GestureResult => {
    if (landmarks.length < 21) {
      return { type: 'UNKNOWN', confidence: 0 };
    }
    
    // Get key points
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];
    
    const wrist = landmarks[0];
    
    // Calculate distances
    const thumbIndexDistance = Math.sqrt(
      Math.pow(thumbTip.x - indexTip.x, 2) + 
      Math.pow(thumbTip.y - indexTip.y, 2)
    );
    
    // Check for pinch gesture (thumb and index finger close together)
    if (thumbIndexDistance < 0.05) {
      return { type: 'PINCH', confidence: 0.9, landmarks };
    }
    
    // Check for fist (all fingers curled)
    const fingersExtended = [
      thumbTip.y < indexTip.y,
      indexTip.y < middleTip.y,
      middleTip.y < ringTip.y,
      ringTip.y < pinkyTip.y
    ];
    
    const extendedFingers = fingersExtended.filter(extended => extended).length;
    
    if (extendedFingers <= 1) {
      return { type: 'FIST', confidence: 0.85, landmarks };
    }
    
    // Check for open hand (all fingers extended)
    if (extendedFingers >= 3) {
      return { type: 'OPEN_HAND', confidence: 0.8, landmarks };
    }
    
    // Default to unknown
    return { type: 'UNKNOWN', confidence: 0.1, landmarks };
  };
  
  // Start gesture recognition
  const start = async () => {
    if (!handsRef.current) {
      setError('MediaPipe Hands not initialized');
      return;
    }
    
    try {
      // Create video element if it doesn't exist
      if (!videoRef.current) {
        const video = document.createElement('video');
        video.style.display = 'none';
        document.body.appendChild(video);
        videoRef.current = video;
      }
      
      // Create camera instance
      const camera = new Camera(videoRef.current, {
        onFrame: async () => {
          if (videoRef.current && handsRef.current) {
            await handsRef.current.send({ image: videoRef.current });
          }
        },
        width: 1280,
        height: 720
      });
      
      // Start camera
      await camera.start();
      cameraRef.current = camera;
      setIsRunning(true);
      setError(null);
    } catch (err) {
      setError('Failed to start camera');
      console.error('Error starting camera:', err);
    }
  };
  
  // Stop gesture recognition
  const stop = () => {
    if (cameraRef.current) {
      cameraRef.current.stop();
      cameraRef.current = null;
    }
    setIsRunning(false);
  };
  
  return {
    isRunning,
    start,
    stop,
    error
  };
};

export default useGestureRecognition;