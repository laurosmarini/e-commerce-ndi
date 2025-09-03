import React, { useState, useEffect, useRef } from 'react';
import behaviorTrackingService from './BehaviorTrackingService';

// Dwell time tracker props
interface DwellTimeTrackerProps {
  target: string;
  children: React.ReactNode;
  onDwell?: (duration: number) => void;
}

const DwellTimeTracker: React.FC<DwellTimeTrackerProps> = ({
  target,
  children,
  onDwell
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [dwellDuration, setDwellDuration] = useState(0);
  const hoverStartTimeRef = useRef<number | null>(null);
  const dwellIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Handle mouse enter
  const handleMouseEnter = () => {
    setIsHovered(true);
    hoverStartTimeRef.current = Date.now();
    
    // Set up interval to track dwell time
    if (dwellIntervalRef.current) {
      clearInterval(dwellIntervalRef.current);
    }
    
    dwellIntervalRef.current = setInterval(() => {
      if (hoverStartTimeRef.current) {
        const duration = Date.now() - hoverStartTimeRef.current;
        setDwellDuration(duration);
        
        // Notify parent of dwell time
        if (onDwell) {
          onDwell(duration);
        }
      }
    }, 1000); // Update every second
  };
  
  // Handle mouse leave
  const handleMouseLeave = () => {
    setIsHovered(false);
    
    // Clear interval
    if (dwellIntervalRef.current) {
      clearInterval(dwellIntervalRef.current);
      dwellIntervalRef.current = null;
    }
    
    // Track dwell time if significant
    if (hoverStartTimeRef.current) {
      const duration = Date.now() - hoverStartTimeRef.current;
      setDwellDuration(duration);
      
      // Track significant dwell times (over 1 second)
      if (duration > 1000) {
        behaviorTrackingService.trackDwell(target, duration);
      }
      
      // Notify parent
      if (onDwell) {
        onDwell(duration);
      }
    }
    
    // Reset start time
    hoverStartTimeRef.current = null;
  };
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (dwellIntervalRef.current) {
        clearInterval(dwellIntervalRef.current);
      }
    };
  }, []);
  
  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ position: 'relative' }}
    >
      {children}
      {isHovered && dwellDuration > 0 && (
        <div style={{
          position: 'absolute',
          top: '-20px',
          right: '0',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '2px 6px',
          borderRadius: '3px',
          fontSize: '10px',
          pointerEvents: 'none'
        }}>
          {Math.floor(dwellDuration / 1000)}s
        </div>
      )}
    </div>
  );
};

export default DwellTimeTracker;