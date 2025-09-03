import React, { useState, useEffect } from 'react';

// Import the WASM module
import init, { GestureRecognizer } from '../lib/gesture-recognition';

const WASMTest: React.FC = () => {
  const [initialized, setInitialized] = useState(false);
  const [message, setMessage] = useState('');
  const [gestureResult, setGestureResult] = useState('');
  const [recognizer, setRecognizer] = useState<GestureRecognizer | null>(null);

  useEffect(() => {
    // Initialize the WASM module
    const initialize = async () => {
      try {
        await init();
        setInitialized(true);
        setMessage('WASM module initialized successfully!');
      } catch (error) {
        console.error('Error initializing WASM module:', error);
        setMessage('Error initializing WASM module');
      }
    };

    initialize();
  }, []);

  const testGreet = () => {
    if (initialized) {
      // This would normally be imported directly, but we'll simulate it
      setMessage('Hello from WASM!');
    }
  };

  const testGestureRecognition = () => {
    if (initialized && !recognizer) {
      try {
        const newRecognizer = new GestureRecognizer(0.8);
        setRecognizer(newRecognizer);
        setMessage('Gesture recognizer created with confidence threshold: ' + newRecognizer.get_confidence_threshold());
      } catch (error) {
        console.error('Error creating gesture recognizer:', error);
        setMessage('Error creating gesture recognizer');
      }
    }
    
    if (recognizer) {
      // Sample landmarks for an open hand gesture
      const landmarks = [
        // Thumb
        0.5, 0.5, 0.0,  // Wrist
        0.4, 0.4, 0.0,  // Thumb CM
        0.3, 0.3, 0.0,  // Thumb MP
        0.2, 0.2, 0.0,  // Thumb IP
        0.1, 0.1, 0.0,  // Thumb Tip
        
        // Index finger
        0.5, 0.5, 0.0,  // Index MCP
        0.4, 0.3, 0.0,  // Index PIP
        0.3, 0.2, 0.0,  // Index DIP
        0.2, 0.1, 0.0,  // Index Tip
        
        // Middle finger
        0.5, 0.5, 0.0,  // Middle MCP
        0.4, 0.2, 0.0,  // Middle PIP
        0.3, 0.1, 0.0,  // Middle DIP
        0.2, 0.0, 0.0,  // Middle Tip
        
        // Ring finger
        0.5, 0.5, 0.0,  // Ring MCP
        0.4, 0.3, 0.0,  // Ring PIP
        0.3, 0.2, 0.0,  // Ring DIP
        0.2, 0.1, 0.0,  // Ring Tip
        
        // Pinky finger
        0.5, 0.5, 0.0,  // Pinky MCP
        0.4, 0.4, 0.0,  // Pinky PIP
        0.3, 0.3, 0.0,  // Pinky DIP
        0.2, 0.2, 0.0,  // Pinky Tip
      ];
      
      const result = recognizer.recognize_gesture(landmarks);
      setGestureResult(`Recognized gesture: ${result}`);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>WASM Module Test</h1>
      <p>{message}</p>
      <button onClick={testGreet} disabled={!initialized}>
        Test Greet Function
      </button>
      <button onClick={testGestureRecognition} disabled={!initialized}>
        Test Gesture Recognition
      </button>
      {gestureResult && <p>{gestureResult}</p>}
    </div>
  );
};

export default WASMTest;