import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import useHolographicShader from './useHolographicShader';
import Model from './Model'; // Import the new Model component

// Holographic product viewer props
interface HolographicProductViewerProps {
  position?: [number, number, number];
  scale?: [number, number, number];
  color?: string;
  intensity?: number;
  scanlineSpeed?: number;
  scanlineSpacing?: number;
  fresnelPower?: number;
  rotationSpeed?: number;
  modelPath?: string; // Add modelPath to props
  simplification?: number; // Add simplification prop
}

const HolographicProductViewer: React.FC<HolographicProductViewerProps> = ({
  position = [0, 0, 0],
  scale = [1, 1, 1],
  color = '#00F3FF',
  intensity = 1.0,
  scanlineSpeed = 10.0,
  scanlineSpacing = 50.0,
  fresnelPower = 3.0,
  rotationSpeed = 0.5,
  modelPath = '/models/product-placeholder.glb', // Default placeholder model
  simplification = 0 // Default to no simplification
}) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Create holographic material
  const material = useHolographicShader({
    color,
    intensity,
    scanlineSpeed,
    scanlineSpacing,
    fresnelPower
  });
  
  // Update material uniforms on each frame
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (material.uniforms) {
      material.uniforms.time.value = time;
      
      // Update view direction uniform
      if (groupRef.current) {
        const cameraPosition = state.camera.position;
        const meshPosition = groupRef.current.getWorldPosition(new THREE.Vector3());
        const viewDirection = cameraPosition.clone().sub(meshPosition).normalize();
        material.uniforms.viewDirection.value = viewDirection;
      }
    }
    
    // Rotate the product
    if (groupRef.current) {
      groupRef.current.rotation.y += rotationSpeed * 0.01;
    }
  });
  
  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Render the new Model component with simplification */}
      <Model material={material} modelPath={modelPath} simplification={simplification} />
      
      {/* Add some glow effect (optional, could be part of the model itself) */}
      {/* This might need adjustment depending on the model's size */}
      {/*
      <mesh geometry={geometry} scale={[1.05, 1.05, 1.05]}>
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={0.1} 
          side={THREE.BackSide}
        />
      </mesh>
      */}
    </group>
  );
};

export default HolographicProductViewer;