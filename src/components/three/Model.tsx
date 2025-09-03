import React, { useEffect } from 'react';
import { useGLTF, Decimate } from '@react-three/drei';
import * as THREE from 'three';

interface ModelProps {
  material: THREE.ShaderMaterial;
  modelPath: string;
  simplification: number; // 0 is original, 1 is fully simplified
}

const Model: React.FC<ModelProps> = ({ material, modelPath, simplification }) => {
  const { scene } = useGLTF(modelPath);

  useEffect(() => {
    if (scene) {
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          (child as THREE.Mesh).material = material;
        }
      });
    }
  }, [scene, material]);

  return (
    <Decimate simplification={simplification}>
      <primitive object={scene} />
    </Decimate>
  );
};

// Preload the model to improve performance
useGLTF.preload('/models/product-placeholder.glb');

export default Model;
