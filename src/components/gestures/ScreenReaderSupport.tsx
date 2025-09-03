import React, { useState, useEffect } from 'react';

// Screen reader support component
interface ScreenReaderSupportProps {
  currentGesture: string;
  gestureHistory: string[];
}

const ScreenReaderSupport: React.FC<ScreenReaderSupportProps> = ({ 
  currentGesture,
  gestureHistory
}) => {
  const [isScreenReaderActive, setIsScreenReaderActive] = useState(false);
  
  // Check if screen reader is active
  useEffect(() => {
    // This is a simplified check - in a real app, you might use more sophisticated detection
    const checkScreenReader = () => {
      // Check for screen reader specific CSS classes or attributes
      const hasScreenReaderClass = document.body.classList.contains('sr-only') ||
        document.body.classList.contains('screen-reader-text');
      
      // Check for assistive technology user agent strings
      const userAgent = navigator.userAgent.toLowerCase();
      const hasScreenReaderUA = userAgent.includes('nvda') || 
        userAgent.includes('jaws') || 
        userAgent.includes('voiceover');
      
      setIsScreenReaderActive(hasScreenReaderClass || hasScreenReaderUA);
    };
    
    // Check on mount and when gesture changes
    checkScreenReader();
  }, [currentGesture]);
  
  // Get gesture description for screen readers
  const getGestureDescription = (gesture: string) => {
    switch (gesture) {
      case 'OPEN_HAND':
        return 'Open hand gesture detected. Use this to select products.';
      case 'FIST':
        return 'Fist gesture detected. Use this to rotate objects.';
      case 'PINCH':
        return 'Pinch gesture detected. Use this to zoom in or out.';
      case 'SWIPE_LEFT':
        return 'Swipe left gesture detected. Navigate to previous item.';
      case 'SWIPE_RIGHT':
        return 'Swipe right gesture detected. Navigate to next item.';
      case 'SWIPE_UP':
        return 'Swipe up gesture detected. Scroll up or expand view.';
      case 'SWIPE_DOWN':
        return 'Swipe down gesture detected. Scroll down or collapse view.';
      default:
        return 'Unknown gesture detected.';
    }
  };
  
  // Get gesture instructions for screen readers
  const getGestureInstructions = () => {
    return `
      Gesture controls enabled. 
      Press Spacebar for open hand, F for fist, P for pinch.
      Use arrow keys for swiping gestures.
      Current gesture: ${getGestureDescription(currentGesture)}
    `;
  };
  
  return (
    <>
      {/* Visually hidden element for screen readers */}
      <div 
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'absolute',
          left: '-10000px',
          top: 'auto',
          width: '1px',
          height: '1px',
          overflow: 'hidden'
        }}
      >
        {isScreenReaderActive && getGestureInstructions()}
      </div>
      
      {/* Keyboard shortcuts help for screen readers */}
      <div 
        aria-label="Keyboard shortcuts"
        style={{
          position: 'absolute',
          left: '-10000px',
          top: 'auto',
          width: '1px',
          height: '1px',
          overflow: 'hidden'
        }}
      >
        <h3>Keyboard Shortcuts</h3>
        <ul>
          <li>Spacebar: Open Hand gesture</li>
          <li>F: Fist gesture</li>
          <li>P: Pinch gesture</li>
          <li>Arrow Left: Swipe Left</li>
          <li>Arrow Right: Swipe Right</li>
          <li>Arrow Up: Swipe Up</li>
          <li>Arrow Down: Swipe Down</li>
        </ul>
      </div>
      
      {/* Gesture history for screen readers */}
      <div 
        aria-label="Recent gestures"
        style={{
          position: 'absolute',
          left: '-10000px',
          top: 'auto',
          width: '1px',
          height: '1px',
          overflow: 'hidden'
        }}
      >
        <h3>Recent Gestures</h3>
        <ul>
          {gestureHistory.slice(0, 5).map((gesture, index) => (
            <li key={index}>{getGestureDescription(gesture)}</li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default ScreenReaderSupport;