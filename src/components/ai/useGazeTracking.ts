import { useState, useEffect, useRef } from 'react';
import { Vector3 } from 'three';
import behaviorTrackingService from './BehaviorTrackingService';

// Gaze tracking hook
const useGazeTracking = (targetElement?: string) => {
  const [gazePosition, setGazePosition] = useState<Vector3>(new Vector3(0, 0, 0));
  const [gazeDuration, setGazeDuration] = useState(0);
  const gazeStartTimeRef = useRef<number | null>(null);
  const gazeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Handle mouse movement for gaze tracking
  const handleMouseMove = (event: MouseEvent) => {
    // Update gaze position
    setGazePosition(new Vector3(event.clientX, event.clientY, 0));
    
    // Reset gaze duration tracking
    if (gazeStartTimeRef.current) {
      const duration = Date.now() - gazeStartTimeRef.current;
      setGazeDuration(duration);
      
      // Track dwell time if duration is significant
      if (duration > 1000 && targetElement) { // 1 second threshold
        behaviorTrackingService.trackDwell(targetElement, duration);
      }
    }
    
    // Reset start time
    gazeStartTimeRef.current = Date.now();
    
    // Clear existing timeout
    if (gazeTimeoutRef.current) {
      clearTimeout(gazeTimeoutRef.current);
    }
    
    // Set new timeout to track gaze
    gazeTimeoutRef.current = setTimeout(() => {
      if (gazeStartTimeRef.current) {
        const duration = Date.now() - gazeStartTimeRef.current;
        setGazeDuration(duration);
        
        // Track gaze event
        behaviorTrackingService.trackGaze(
          gazePosition,
          targetElement || 'unknown',
          duration
        );
      }
    }, 100); // Track gaze every 100ms
  };
  
  // Set up event listeners
  useEffect(() => {
    // Initialize start time
    gazeStartTimeRef.current = Date.now();
    
    // Add mouse move listener
    window.addEventListener('mousemove', handleMouseMove);
    
    // Set up interval to periodically track gaze
    const interval = setInterval(() => {
      if (gazeStartTimeRef.current) {
        const duration = Date.now() - gazeStartTimeRef.current;
        setGazeDuration(duration);
      }
    }, 1000);
    
    // Clean up
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearInterval(interval);
      
      if (gazeTimeoutRef.current) {
        clearTimeout(gazeTimeoutRef.current);
      }
    };
  }, [targetElement]);
  
  return {
    gazePosition,
    gazeDuration
  };
};

export default useGazeTracking;