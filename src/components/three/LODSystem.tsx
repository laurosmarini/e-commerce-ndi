import React, { useState, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

// LOD level definition
interface LODLevel {
  distance: number;
  component: React.ReactNode;
}

// LOD group component
interface LODGroupProps {
  position?: [number, number, number];
  levels: LODLevel[];
}

const LODGroup: React.FC<LODGroupProps> = ({ position = [0, 0, 0], levels }) => {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const [currentLevel, setCurrentLevel] = useState(0);
  
  // Sort levels by distance (closest first)
  const sortedLevels = [...levels].sort((a, b) => a.distance - b.distance);
  
  // Update current LOD level based on camera distance
  useEffect(() => {
    const updateLOD = () => {
      if (!groupRef.current) return;
      
      const distance = camera.position.distanceTo(groupRef.current.getWorldPosition(new THREE.Vector3()));
      
      // Find the appropriate LOD level
      let newLevel = 0;
      for (let i = sortedLevels.length - 1; i >= 0; i--) {
        if (distance >= sortedLevels[i].distance) {
          newLevel = i;
          break;
        }
      }
      
      setCurrentLevel(newLevel);
    };
    
    // Update LOD on each frame
    let frameId = requestAnimationFrame(function loop() {
      updateLOD();
      frameId = requestAnimationFrame(loop);
    });
    
    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [camera, sortedLevels]);
  
  return (
    <group ref={groupRef} position={position}>
      {sortedLevels.map((level, index) => (
        <group key={index} visible={index === currentLevel}>
          {level.component}
        </group>
      ))}
    </group>
  );
};

export default LODGroup;