import React, { useState, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Product inspection props
interface ProductInspectionProps {
  children: React.ReactNode;
  onZoomChange?: (zoom: number) => void;
  onRotationChange?: (rotation: [number, number, number]) => void;
}

const ProductInspection: React.FC<ProductInspectionProps> = ({
  children,
  onZoomChange,
  onRotationChange
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState<[number, number, number]>([0, 0, 0]);
  
  // Handle zoom
  const handleZoom = (delta: number) => {
    const newZoom = Math.max(0.1, Math.min(10, zoom + delta));
    setZoom(newZoom);
    
    if (onZoomChange) {
      onZoomChange(newZoom);
    }
  };
  
  // Handle rotation
  const handleRotation = (deltaX: number, deltaY: number) => {
    const newRotation: [number, number, number] = [
      Math.max(-Math.PI/2, Math.min(Math.PI/2, rotation[0] + deltaY * 0.01)),
      rotation[1] + deltaX * 0.01,
      rotation[2]
    ];
    
    setRotation(newRotation);
    
    if (onRotationChange) {
      onRotationChange(newRotation);
    }
  };
  
  // Update group transform
  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.scale.set(zoom, zoom, zoom);
      groupRef.current.rotation.set(...rotation);
    }
  });
  
  // Setup event listeners for zoom and rotation
  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      handleZoom(-event.deltaY * 0.001);
    };
    
    const handleMouseDown = (event: MouseEvent) => {
      const startX = event.clientX;
      const startY = event.clientY;
      
      const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaX = moveEvent.clientX - startX;
        const deltaY = moveEvent.clientY - startY;
        handleRotation(deltaX, deltaY);
      };
      
      const handleMouseUp = () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
      
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    };
    
    // Add event listeners
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('mousedown', handleMouseDown);
    
    // Cleanup
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [zoom, rotation]);
  
  return (
    <group ref={groupRef}>
      {children}
    </group>
  );
};

export default ProductInspection;