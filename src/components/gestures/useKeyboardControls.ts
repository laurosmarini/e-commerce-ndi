import { useState, useEffect, useCallback } from 'react';

// Keyboard gesture mappings
const KEYBOARD_GESTURES = {
  ' ': 'OPEN_HAND',     // Spacebar
  'f': 'FIST',          // F key
  'p': 'PINCH',         // P key
  'ArrowLeft': 'SWIPE_LEFT',
  'ArrowRight': 'SWIPE_RIGHT',
  'ArrowUp': 'SWIPE_UP',
  'ArrowDown': 'SWIPE_DOWN'
};

// Keyboard controls hook
const useKeyboardControls = (onGesture: (gesture: string) => void) => {
  const [keysPressed, setKeysPressed] = useState<Set<string>>(new Set());
  
  // Handle key down events
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Add key to pressed set
    setKeysPressed(prev => new Set(prev).add(event.key));
    
    // Check if it's a gesture key
    if (KEYBOARD_GESTURES[event.key as keyof typeof KEYBOARD_GESTURES]) {
      event.preventDefault();
      onGesture(KEYBOARD_GESTURES[event.key as keyof typeof KEYBOARD_GESTURES]);
    }
  }, [onGesture]);
  
  // Handle key up events
  const handleKeyUp = useCallback((event: KeyboardEvent) => {
    // Remove key from pressed set
    setKeysPressed(prev => {
      const newSet = new Set(prev);
      newSet.delete(event.key);
      return newSet;
    });
  }, []);
  
  // Setup keyboard event listeners
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    // Cleanup
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);
  
  return { keysPressed };
};

export default useKeyboardControls;