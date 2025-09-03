import React, { useState } from 'react';
import useGestureRecognition, { GestureResult } from './useGestureRecognition';
import useKeyboardControls from './useKeyboardControls';
import useMouseTouchControls from './useMouseTouchControls';
import GestureVisualization from './GestureVisualization';
import ScreenReaderSupport from './ScreenReaderSupport';

const GestureTutorial: React.FC = () => {
  const [currentGesture, setCurrentGesture] = useState<string>('UNKNOWN');
  const [gestureHistory, setGestureHistory] = useState<GestureResult[]>([]);
  const [isTutorialActive, setIsTutorialActive] = useState(true);
  
  // Handle detected gestures
  const handleGestureDetected = (gesture: GestureResult) => {
    setCurrentGesture(gesture.type);
    
    // Add to history (limit to 10)
    setGestureHistory(prev => [gesture, ...prev].slice(0, 10));
  };
  
  // Handle keyboard gestures
  const handleKeyboardGesture = (gesture: string) => {
    setCurrentGesture(gesture);
    
    // Add to history
    setGestureHistory(prev => [{ type: gesture as any, confidence: 0.9 }, ...prev].slice(0, 10));
  };
  
  // Handle mouse/touch gestures
  const handleMouseTouchGesture = (gesture: string) => {
    setCurrentGesture(gesture);
    
    // Add to history
    setGestureHistory(prev => [{ type: gesture as any, confidence: 0.8 }, ...prev].slice(0, 10));
  };
  
  // Initialize gesture recognition
  const {
    isRunning,
    start,
    stop,
    error
  } = useGestureRecognition({
    onGestureDetected: handleGestureDetected,
    minConfidence: 0.7
  });
  
  // Initialize keyboard controls
  useKeyboardControls(handleKeyboardGesture);
  
  // Initialize mouse/touch controls
  const { controls, elementRef } = useMouseTouchControls(handleMouseTouchGesture);
  
  // Start tutorial
  const startTutorial = () => {
    start();
    setIsTutorialActive(true);
  };
  
  // Stop tutorial
  const stopTutorial = () => {
    stop();
    setIsTutorialActive(false);
  };
  
  // Get gesture description
  const getGestureDescription = (gesture: string) => {
    switch (gesture) {
      case 'OPEN_HAND':
        return 'Open Hand - Select product';
      case 'FIST':
        return 'Fist - Rotate object';
      case 'PINCH':
        return 'Pinch - Zoom in/out';
      case 'SWIPE_LEFT':
        return 'Swipe Left - Navigate previous';
      case 'SWIPE_RIGHT':
        return 'Swipe Right - Navigate next';
      case 'SWIPE_UP':
        return 'Swipe Up - Scroll up';
      case 'SWIPE_DOWN':
        return 'Swipe Down - Scroll down';
      default:
        return 'Unknown gesture';
    }
  };
  
  return (
    <div 
      ref={elementRef}
      style={{ 
        padding: '20px', 
        maxWidth: '800px', 
        margin: '0 auto',
        fontFamily: 'Arial, sans-serif'
      }}
    >
      {/* Screen reader support */}
      <ScreenReaderSupport 
        currentGesture={currentGesture}
        gestureHistory={gestureHistory.map(g => g.type)}
      />
      
      <h1>Gesture Recognition Tutorial</h1>
      
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        gap: '20px',
        alignItems: 'center'
      }}>
        {/* Visualization area */}
        <div style={{ 
          border: '2px dashed #333',
          borderRadius: '8px',
          padding: '20px',
          textAlign: 'center',
          width: '100%'
        }}>
          <h2>Hand Tracking Visualization</h2>
          {gestureHistory.length > 0 && gestureHistory[0].landmarks ? (
            <GestureVisualization 
              landmarks={gestureHistory[0].landmarks} 
              width={400}
              height={300}
            />
          ) : (
            <div style={{
              width: '400px',
              height: '300px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.05)',
              borderRadius: '4px'
            }}>
              <p>Waiting for hand detection...</p>
            </div>
          )}
        </div>
        
        {/* Current gesture display */}
        <div style={{
          padding: '20px',
          backgroundColor: '#f0f0f0',
          borderRadius: '8px',
          width: '100%',
          textAlign: 'center'
        }}>
          <h2>Current Gesture</h2>
          <p style={{ 
            fontSize: '24px', 
            fontWeight: 'bold',
            color: currentGesture === 'UNKNOWN' ? '#666' : '#00F3FF'
          }}>
            {getGestureDescription(currentGesture)}
          </p>
        </div>
        
        {/* Gesture history */}
        <div style={{
          width: '100%'
        }}>
          <h2>Recent Gestures</h2>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            {gestureHistory.map((gesture, index) => (
              <div 
                key={index} 
                style={{
                  padding: '10px',
                  backgroundColor: index === 0 ? '#e0f7ff' : '#f9f9f9',
                  borderRadius: '4px',
                  borderLeft: `4px solid ${index === 0 ? '#00F3FF' : '#ccc'}`
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{ fontWeight: 'bold' }}>
                    {getGestureDescription(gesture.type)}
                  </span>
                  <span style={{ 
                    fontSize: '12px', 
                    color: '#666' 
                  }}>
                    Confidence: {(gesture.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Controls */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginTop: '20px'
        }}>
          {!isRunning ? (
            <button
              onClick={startTutorial}
              style={{
                padding: '12px 24px',
                backgroundColor: '#00F3FF',
                color: '#000',
                border: 'none',
                borderRadius: '4px',
                fontSize: '16px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Start Tutorial
            </button>
          ) : (
            <button
              onClick={stopTutorial}
              style={{
                padding: '12px 24px',
                backgroundColor: '#ff4d4d',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                fontSize: '16px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Stop Tutorial
            </button>
          )}
        </div>
        
        {/* Error display */}
        {error && (
          <div style={{
            padding: '10px',
            backgroundColor: '#ffebee',
            color: '#c62828',
            borderRadius: '4px',
            width: '100%',
            textAlign: 'center'
          }}>
            <p>Error: {error}</p>
          </div>
        )}
        
        {/* Instructions */}
        <div style={{
          backgroundColor: '#e3f2fd',
          padding: '20px',
          borderRadius: '8px',
          width: '100%'
        }}>
          <h3>How to Use</h3>
          <ul style={{ textAlign: 'left' }}>
            <li>Ensure good lighting and position your hand in view of the camera</li>
            <li>Keep your hand steady for better detection</li>
            <li>Try different gestures to see how they're recognized</li>
            <li>The system detects: Open Hand, Fist, Pinch, Swipes</li>
          </ul>
          
          <h3>Accessibility Controls</h3>
          <ul style={{ textAlign: 'left' }}>
            <li><strong>Keyboard:</strong> Space (Open Hand), F (Fist), P (Pinch), Arrow Keys (Swipes)</li>
            <li><strong>Mouse:</strong> Click and drag to simulate gestures</li>
            <li><strong>Touch:</strong> Tap and drag to simulate gestures</li>
            <li><strong>Screen Reader:</strong> Automatic announcements of gestures</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default GestureTutorial;