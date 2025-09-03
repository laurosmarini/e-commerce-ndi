import React, { Suspense, useState, useEffect } from 'react';
import { useGLTF, useProgress, useTexture } from '@react-three/drei';
import * as THREE from 'three';

// Loading spinner component
const LoadingSpinner: React.FC<{ progress?: number }> = ({ progress }) => {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#00F3FF" wireframe />
      </mesh>
      {progress !== undefined && (
        <mesh position={[0, -1.5, 0]}>
          <boxGeometry args={[2 * (progress / 100), 0.1, 0.1]} />
          <meshStandardMaterial color="#00FFA3" />
        </mesh>
      )}
    </group>
  );
};

// Error fallback component
const ErrorFallback: React.FC<{ error: string }> = ({ error }) => {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="red" />
    </mesh>
  );
};

// Product model component
interface ProductModelProps {
  url: string;
  position?: [number, number, number];
  scale?: [number, number, number];
  onLoad?: () => void;
  onError?: (error: string) => void;
  onProgress?: (progress: number) => void;
}

const ProductModel: React.FC<ProductModelProps> = ({ 
  url, 
  position = [0, 0, 0], 
  scale = [1, 1, 1],
  onLoad,
  onError,
  onProgress
}) => {
  try {
    // Load GLTF model
    const { scene, animations, progress, error } = useGLTF(url) as any;
    
    // Report progress
    useEffect(() => {
      if (onProgress) {
        onProgress(progress);
      }
    }, [progress, onProgress]);
    
    // Call onLoad callback when model is loaded
    useEffect(() => {
      if (scene && onLoad) {
        onLoad();
      }
    }, [scene, onLoad]);
    
    // Call onError callback if there's an error
    useEffect(() => {
      if (error && onError) {
        onError(error.message || 'Unknown error');
      }
    }, [error, onError]);
    
    if (progress < 100) {
      return <LoadingSpinner progress={progress} />;
    }
    
    if (error) {
      return <ErrorFallback error={error.message || 'Unknown error'} />;
    }
    
    // Clone the scene to allow multiple instances
    const clonedScene = scene.clone();
    
    // Apply scale and position
    clonedScene.scale.set(...scale);
    clonedScene.position.set(...position);
    
    return <primitive object={clonedScene} />;
  } catch (error) {
    return <ErrorFallback error={error instanceof Error ? error.message : 'Unknown error'} />;
  }
};

// Texture loader component
interface TextureLoaderProps {
  url: string;
  onLoad?: (texture: THREE.Texture) => void;
  onError?: (error: string) => void;
}

const TextureLoader: React.FC<TextureLoaderProps> = ({ 
  url, 
  onLoad,
  onError
}) => {
  const { textures, error } = useTexture({ map: url }) as any;
  
  useEffect(() => {
    if (textures?.map && onLoad) {
      onLoad(textures.map);
    }
  }, [textures, onLoad]);
  
  useEffect(() => {
    if (error && onError) {
      onError(error.message || 'Unknown error');
    }
  }, [error, onError]);
  
  return null;
};

// Product loader component
interface ProductLoaderProps {
  modelUrl: string;
  textureUrl?: string;
  position?: [number, number, number];
  scale?: [number, number, number];
  onLoad?: () => void;
  onError?: (error: string) => void;
  onProgress?: (progress: number) => void;
}

const ProductLoader: React.FC<ProductLoaderProps> = ({ 
  modelUrl, 
  textureUrl,
  position = [0, 0, 0],
  scale = [1, 1, 1],
  onLoad,
  onError,
  onProgress
}) => {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ProductModel 
        url={modelUrl} 
        position={position}
        scale={scale}
        onLoad={onLoad}
        onError={onError}
        onProgress={onProgress}
      />
      {textureUrl && (
        <TextureLoader 
          url={textureUrl} 
          onLoad={setTexture}
          onError={onError}
        />
      )}
    </Suspense>
  );
};

export default ProductLoader;