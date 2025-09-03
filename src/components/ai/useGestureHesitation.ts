import { useState, useEffect, useRef } from 'react';
import behaviorTrackingService from './BehaviorTrackingService';

// Gesture hesitation detector hook
const useGestureHesitation = (targetElement?: string) => {
  const [hesitationCount, setHesitationCount] = useState(0);
  const gestureStartTimeRef = useRef<number | null>(null);
  const hesitationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Track gesture start
  const trackGestureStart = () => {
    gestureStartTimeRef.current = Date.now();
    
    // Clear existing timeout
    if (hesitationTimeoutRef.current) {
      clearTimeout(hesitationTimeoutRef.current);
    }
    
    // Set timeout to detect hesitation
    hesitationTimeoutRef.current = setTimeout(() => {
      // If gesture hasn't completed after 2 seconds, it's hesitation
      if (gestureStartTimeRef.current) {
        const duration = Date.now() - gestureStartTimeRef.current;
        if (duration > 2000) { // 2 second threshold
          setHesitationCount(prev => prev + 1);
          
          // Track hesitation
          behaviorTrackingService.trackInteraction(
            'gesture_hesitation',
            targetElement || 'unknown'
          );
        }
      }
    }, 2000);
  };
  
  // Track gesture completion
  const trackGestureComplete = () => {
    // Clear hesitation timeout
    if (hesitationTimeoutRef.current) {
      clearTimeout(hesitationTimeoutRef.current);
      hesitationTimeoutRef.current = null;
    }
    
    // Reset start time
    gestureStartTimeRef.current = null;
  };
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (hesitationTimeoutRef.current) {
        clearTimeout(hesitationTimeoutRef.current);
      }
    };
  }, []);
  
  return {
    hesitationCount,
    trackGestureStart,
    trackGestureComplete
  };
};

export default useGestureHesitation;