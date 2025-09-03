import React, { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

// HDR environment map props
interface HDREnvironmentMapProps {
  url: string;
  intensity?: number;
  onLoad?: () => void;
  onError?: (error: string) => void;
}

const HDREnvironmentMap: React.FC<HDREnvironmentMapProps> = ({
  url,
  intensity = 1,
  onLoad,
  onError
}) => {
  const { scene, gl } = useThree();
  const pmremGenerator = useRef<THREE.PMREMGenerator | null>(null);
  
  // Load HDR texture
  const { texture, error } = useTexture({ map: url }) as any;
  
  // Setup PMREM generator
  useEffect(() => {
    pmremGenerator.current = new THREE.PMREMGenerator(gl);
    pmremGenerator.current.compileEquirectangularShader();
    
    return () => {
      if (pmremGenerator.current) {
        pmremGenerator.current.dispose();
      }
    };
  }, [gl]);
  
  // Apply environment map
  useEffect(() => {
    if (!texture || !pmremGenerator.current) return;
    
    try {
      // Generate cubemap from equirectangular texture
      const hdrCubeRenderTarget = pmremGenerator.current.fromEquirectangular(texture);
      
      // Set environment map
      scene.environment = hdrCubeRenderTarget.texture;
      scene.background = hdrCubeRenderTarget.texture;
      
      // Set intensity
      if (scene.environment) {
        (scene.environment as any).intensity = intensity;
      }
      
      // Clean up
      texture.dispose();
      hdrCubeRenderTarget.dispose();
      
      if (onLoad) {
        onLoad();
      }
    } catch (err) {
      if (onError) {
        onError(err instanceof Error ? err.message : 'Unknown error');
      }
    }
  }, [texture, scene, intensity, onLoad, onError]);
  
  // Handle errors
  useEffect(() => {
    if (error && onError) {
      onError(error.message || 'Failed to load HDR environment map');
    }
  }, [error, onError]);
  
  return null;
};

export default HDREnvironmentMap;