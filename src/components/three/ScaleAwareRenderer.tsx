import React, { useRef, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Scale-aware rendering props
interface ScaleAwareRendererProps {
  children: React.ReactNode;
  realWorldSize?: [number, number, number]; // Size in meters
  modelSize?: [number, number, number];    // Size in model units
  onScaleChange?: (scale: number) => void;
}

const ScaleAwareRenderer: React.FC<ScaleAwareRendererProps> = ({
  children,
  realWorldSize = [0.1, 0.1, 0.1], // Default to 10cm cube
  modelSize = [1, 1, 1],
  onScaleChange
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const { camera, scene } = useThree();
  
  // Calculate scale factor
  useEffect(() => {
    if (!groupRef.current) return;
    
    // Calculate scale based on real world size vs model size
    const [realWidth, realHeight, realDepth] = realWorldSize;
    const [modelWidth, modelHeight, modelDepth] = modelSize;
    
    // Use the largest dimension to determine scale
    const scaleX = realWidth / modelWidth;
    const scaleY = realHeight / modelHeight;
    const scaleZ = realDepth / modelDepth;
    
    // Use the average scale
    const scale = (scaleX + scaleY + scaleZ) / 3;
    
    // Apply scale
    groupRef.current.scale.set(scale, scale, scale);
    
    // Notify of scale change
    if (onScaleChange) {
      onScaleChange(scale);
    }
  }, [realWorldSize, modelSize, onScaleChange]);
  
  return (
    <group ref={groupRef}>
      {children}
    </group>
  );
};

export default ScaleAwareRenderer;