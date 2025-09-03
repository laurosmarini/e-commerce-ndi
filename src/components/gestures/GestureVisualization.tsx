import React, { useRef, useEffect } from 'react';
import { HAND_CONNECTIONS } from '@mediapipe/hands';

interface GestureVisualizationProps {
  landmarks?: any[];
  width?: number;
  height?: number;
}

const GestureVisualization: React.FC<GestureVisualizationProps> = ({ 
  landmarks, 
  width = 400, 
  height = 300 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !landmarks) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw connections
    ctx.strokeStyle = '#00F3FF';
    ctx.lineWidth = 2;
    
    HAND_CONNECTIONS.forEach(([start, end]) => {
      const startPoint = landmarks[start];
      const endPoint = landmarks[end];
      
      if (startPoint && endPoint) {
        ctx.beginPath();
        ctx.moveTo(startPoint.x * width, startPoint.y * height);
        ctx.lineTo(endPoint.x * width, endPoint.y * height);
        ctx.stroke();
      }
    });
    
    // Draw landmarks
    ctx.fillStyle = '#FF00E4';
    landmarks.forEach((landmark) => {
      ctx.beginPath();
      ctx.arc(landmark.x * width, landmark.y * height, 5, 0, 2 * Math.PI);
      ctx.fill();
    });
  }, [landmarks, width, height]);
  
  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ 
        border: '1px solid #333',
        borderRadius: '8px',
        backgroundColor: 'rgba(0, 0, 0, 0.1)'
      }}
    />
  );
};

export default GestureVisualization;