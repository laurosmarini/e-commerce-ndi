import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Stats } from '@react-three/drei';
import * as THREE from 'three';
import ProductLoader from './ProductLoader';
import LODGroup from './LODSystem';
import HolographicProductViewer from './HolographicProductViewer';
import MaterialVariant from './MaterialVariant';
import DynamicIntensityController from './DynamicIntensityController';
import ScaleAwareRenderer from './ScaleAwareRenderer';
import MaterialSelectionUI from './MaterialSelectionUI';
import ProductInspection from './ProductInspection';
import LightingControl from './LightingControl';
import HDREnvironmentMap from './HDREnvironmentMap';
import DynamicShadow from './DynamicShadow';
import WebXRManager from '../ar/WebXRManager';
import ARProductPlacement from '../ar/ARProductPlacement';

// Performance monitoring component
const PerformanceMonitor: React.FC = () => {
  const [fps, setFps] = useState(60);
  const [memory, setMemory] = useState(0);
  
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    
    const updateFps = () => {
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime - lastTime >= 1000) {
        setFps(Math.round((frameCount * 1000) / (currentTime - lastTime)));
        frameCount = 0;
        lastTime = currentTime;
        
        // Memory usage (if available)
        if (performance.memory) {
          setMemory(Math.round(performance.memory.usedJSHeapSize / 1048576));
        }
      }
      
      requestAnimationFrame(updateFps);
    };
    
    updateFps();
  }, []);
  
  return (
    <div style={{
      position: 'absolute',
      top: '10px',
      left: '10px',
      color: 'white',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      padding: '10px',
      borderRadius: '5px',
      fontFamily: 'monospace',
      fontSize: '12px',
      zIndex: 1000
    }}>
      <div>FPS: {fps}</div>
      {memory > 0 && <div>Memory: {memory}MB</div>}
    </div>
  );
};

// Responsive camera component
const ResponsiveCamera: React.FC = () => {
  const { camera, size } = useThree();
  
  useEffect(() => {
    camera.aspect = size.width / size.height;
    camera.updateProjectionMatrix();
  }, [size, camera]);
  
  return (
    <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={75} />
  );
};

// Material options
const MATERIAL_OPTIONS = [
  { id: 'metal', name: 'Metal', color: '#c0c0c0', roughness: 0.1, metalness: 0.9 },
  { id: 'plastic', name: 'Plastic', color: '#ffffff', roughness: 0.5, metalness: 0.1 },
  { id: 'wood', name: 'Wood', color: '#8B4513', roughness: 0.8, metalness: 0.0 },
  { id: 'glass', name: 'Glass', color: '#add8e6', roughness: 0.05, metalness: 0.05 }
];

// Main 3D scene component
const Scene: React.FC = () => {
  const [modelLoaded, setModelLoaded] = useState(false);
  const [intensity, setIntensity] = useState(1.0);
  const [selectedMaterial, setSelectedMaterial] = useState('metal');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState<[number, number, number]>([0, 0, 0]);
  const [scale, setScale] = useState(1);
  const [lighting, setLighting] = useState({
    intensity: 1,
    color: '#ffffff',
    temperature: 6500,
    shadows: true
  });
  const [arMode, setArMode] = useState(false);
  
  // Mock model URL - in a real app, this would point to an actual 3D model
  const modelUrl = "/models/sample-product.glb";
  // Mock HDR environment map URL
  const hdrUrl = "/textures/hdr/studio.hdr";
  
  const handleModelLoad = () => {
    setModelLoaded(true);
  };
  
  const handleModelError = (error: string) => {
    console.error("Error loading model:", error);
  };
  
  const handleProgress = (progress: number) => {
    // Handle loading progress
  };
  
  const handleLightingChange = (settings: {
    intensity: number;
    color: string;
    temperature: number;
    shadows: boolean;
  }) => {
    setLighting(settings);
  };
  
  const handleARSessionStart = () => {
    setArMode(true);
  };
  
  const handleARSessionEnd = () => {
    setArMode(false);
  };
  
  const handlePlaceProduct = (position: THREE.Vector3) => {
    console.log('Product placed at:', position);
  };
  
  return (
    <>
      <ResponsiveCamera />
      <ambientLight intensity={0.5 * lighting.intensity} />
      <pointLight 
        position={[10, 10, 10]} 
        intensity={1 * lighting.intensity}
        color={lighting.color}
      />
      
      {/* HDR environment map */}
      <HDREnvironmentMap 
        url={hdrUrl}
        intensity={lighting.intensity}
      />
      
      {/* Dynamic shadows */}
      <DynamicShadow 
        enabled={lighting.shadows}
        opacity={0.3}
      />
      
      {/* Product inspection wrapper */}
      <ProductInspection
        onZoomChange={setZoom}
        onRotationChange={setRotation}
      >
        {/* Scale-aware renderer */}
        <ScaleAwareRenderer
          realWorldSize={[0.1, 0.1, 0.1]}
          modelSize={[1, 1, 1]}
          onScaleChange={setScale}
        >
          {/* Holographic product viewers with different variants */}
          <HolographicProductViewer
            position={[-2, 0, 0]}
            scale={[1, 1, 1]}
            color="#00F3FF"
            intensity={intensity}
            rotationSpeed={0.3}
          />
          
          <MaterialVariant variant="minimal">
            <HolographicProductViewer
              position={[0, 0, 0]}
              scale={[1, 1, 1]}
              intensity={intensity}
              rotationSpeed={0.5}
            />
          </MaterialVariant>
          
          <MaterialVariant variant="biophilic">
            <HolographicProductViewer
              position={[2, 0, 0]}
              scale={[1, 1, 1]}
              intensity={intensity}
              rotationSpeed={0.7}
            />
          </MaterialVariant>
        </ScaleAwareRenderer>
      </ProductInspection>
      
      <OrbitControls 
        enableZoom={false} // We're handling zoom ourselves
        enablePan={true}
        enableRotate={false} // We're handling rotation ourselves
        autoRotate={false}
      />
      
      <DynamicIntensityController 
        initialValue={intensity}
        onChange={setIntensity}
      />
      
      <MaterialSelectionUI
        materials={MATERIAL_OPTIONS}
        selectedMaterial={selectedMaterial}
        onMaterialChange={setSelectedMaterial}
      />
      
      <LightingControl 
        onLightingChange={handleLightingChange}
      />
      
      {/* WebXR Manager */}
      <WebXRManager 
        onSessionStart={handleARSessionStart}
        onSessionEnd={handleARSessionEnd}
        onError={(error) => console.error('WebXR Error:', error)}
      />
      
      {/* AR Product Placement */}
      {arMode && (
        <ARProductPlacement 
          modelUrl={modelUrl}
          onPlace={handlePlaceProduct}
        />
      )}
    </>
  );
};

// Main Three.js component
const ThreeScene: React.FC = () => {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas>
        <Scene />
      </Canvas>
      <PerformanceMonitor />
    </div>
  );
};

export default ThreeScene;