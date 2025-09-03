import React, { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Dynamic shadow props
interface DynamicShadowProps {
  enabled?: boolean;
  opacity?: number;
  blur?: number;
  position?: [number, number, number];
}

const DynamicShadow: React.FC<DynamicShadowProps> = ({
  enabled = true,
  opacity = 0.5,
  blur = 2,
  position = [0, -1, 0]
}) => {
  const { scene } = useThree();
  const shadowRef = useRef<THREE.Mesh>(null);
  
  // Create shadow plane
  useEffect(() => {
    if (!shadowRef.current) return;
    
    // Create shadow material
    const shadowMaterial = new THREE.ShadowMaterial();
    shadowMaterial.opacity = opacity;
    
    // Apply material to shadow plane
    shadowRef.current.material = shadowMaterial;
  }, [opacity]);
  
  return (
    <>
      {/* Shadow receiver plane */}
      <mesh 
        ref={shadowRef} 
        position={position} 
        rotation={[-Math.PI / 2, 0, 0]}
        visible={enabled}
      >
        <planeGeometry args={[10, 10]} />
      </mesh>
      
      {/* Enable shadows for all objects in the scene */}
      {enabled && (
        <primitive object={scene}>
          {scene.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          })}
        </primitive>
      )}
    </>
  );
};

export default DynamicShadow;