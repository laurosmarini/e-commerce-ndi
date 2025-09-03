import { useState, useEffect, useCallback, useRef } from 'react';

// Mouse/touch gesture mappings
type GestureType = 
  | 'OPEN_HAND'
  | 'FIST'
  | 'PINCH'
  | 'SWIPE_LEFT'
  | 'SWIPE_RIGHT'
  | 'SWIPE_UP'
  | 'SWIPE_DOWN'
  | 'UNKNOWN';

interface MouseTouchControls {
  isMouseDown: boolean;
  isDragging: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

// Mouse/touch controls hook
const useMouseTouchControls = (onGesture: (gesture: GestureType) => void) => {
  const [controls, setControls] = useState<MouseTouchControls>({
    isMouseDown: false,
    isDragging: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0
  });
  
  const elementRef = useRef<HTMLDivElement>(null);
  
  // Handle mouse down
  const handleMouseDown = useCallback((event: MouseEvent) => {
    setControls(prev => ({
      ...prev,
      isMouseDown: true,
      startX: event.clientX,
      startY: event.clientY,
      currentX: event.clientX,
      currentY: event.clientY
    }));
    
    // Emit fist gesture on mouse down
    onGesture('FIST');
  }, [onGesture]);
  
  // Handle mouse move
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (controls.isMouseDown) {
      const deltaX = event.clientX - controls.startX;
      const deltaY = event.clientY - controls.startY;
      
      setControls(prev => ({
        ...prev,
        isDragging: true,
        currentX: event.clientX,
        currentY: event.clientY
      }));
      
      // Emit drag gesture
      if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          // Horizontal swipe
          onGesture(deltaX > 0 ? 'SWIPE_RIGHT' : 'SWIPE_LEFT');
        } else {
          // Vertical swipe
          onGesture(deltaY > 0 ? 'SWIPE_DOWN' : 'SWIPE_UP');
        }
      }
    }
  }, [controls.isMouseDown, controls.startX, controls.startY, onGesture]);
  
  // Handle mouse up
  const handleMouseUp = useCallback((event: MouseEvent) => {
    // Emit open hand gesture on mouse up
    onGesture('OPEN_HAND');
    
    setControls(prev => ({
      ...prev,
      isMouseDown: false,
      isDragging: false
    }));
  }, [onGesture]);
  
  // Handle touch start
  const handleTouchStart = useCallback((event: TouchEvent) => {
    if (event.touches.length > 0) {
      const touch = event.touches[0];
      setControls(prev => ({
        ...prev,
        isMouseDown: true,
        startX: touch.clientX,
        startY: touch.clientY,
        currentX: touch.clientX,
        currentY: touch.clientY
      }));
      
      // Emit fist gesture on touch start
      onGesture('FIST');
    }
  }, [onGesture]);
  
  // Handle touch move
  const handleTouchMove = useCallback((event: TouchEvent) => {
    if (controls.isMouseDown && event.touches.length > 0) {
      const touch = event.touches[0];
      const deltaX = touch.clientX - controls.startX;
      const deltaY = touch.clientY - controls.startY;
      
      setControls(prev => ({
        ...prev,
        isDragging: true,
        currentX: touch.clientX,
        currentY: touch.clientY
      }));
      
      // Emit drag gesture
      if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          // Horizontal swipe
          onGesture(deltaX > 0 ? 'SWIPE_RIGHT' : 'SWIPE_LEFT');
        } else {
          // Vertical swipe
          onGesture(deltaY > 0 ? 'SWIPE_DOWN' : 'SWIPE_UP');
        }
      }
    }
  }, [controls.isMouseDown, controls.startX, controls.startY, onGesture]);
  
  // Handle touch end
  const handleTouchEnd = useCallback((event: TouchEvent) => {
    // Emit open hand gesture on touch end
    onGesture('OPEN_HAND');
    
    setControls(prev => ({
      ...prev,
      isMouseDown: false,
      isDragging: false
    }));
  }, [onGesture]);
  
  // Setup event listeners
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    
    // Mouse events
    element.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    
    // Touch events
    element.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleTouchEnd);
    
    // Cleanup
    return () => {
      element.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      
      element.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd
  ]);
  
  return { controls, elementRef };
};

export default useMouseTouchControls;