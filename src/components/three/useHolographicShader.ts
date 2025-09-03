import { useMemo } from 'react';
import * as THREE from 'three';

// Holographic shader hook
const useHolographicShader = (options: {
  color?: string;
  intensity?: number;
  scanlineSpeed?: number;
  scanlineSpacing?: number;
  fresnelPower?: number;
} = {}) => {
  const {
    color = '#00F3FF',
    intensity = 1.0,
    scanlineSpeed = 10.0,
    scanlineSpacing = 50.0,
    fresnelPower = 3.0
  } = options;
  
  // Parse color
  const colorObj = useMemo(() => new THREE.Color(color), [color]);
  
  // Vertex shader
  const vertexShader = `
    uniform float time;
    uniform float displacementIntensity;
    
    varying vec3 vPosition;
    varying vec3 vNormal;
    varying vec2 vUv;
    
    void main() {
      vPosition = position;
      vNormal = normal;
      vUv = uv;
      
      // Simple displacement effect
      vec3 displacedPosition = position + normal * sin(time * 2.0 + position.x * 10.0) * displacementIntensity;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPosition, 1.0);
    }
  `;
  
  // Fragment shader
  const fragmentShader = `
    uniform float time;
    uniform vec3 viewDirection;
    uniform float intensity;
    uniform float hologramIntensity;
    uniform vec3 hologramColor;
    uniform float scanlineSpeed;
    uniform float scanlineSpacing;
    uniform float fresnelPower;
    
    varying vec3 vPosition;
    varying vec3 vNormal;
    varying vec2 vUv;
    
    void main() {
      // Normalize vectors
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(viewDirection);
      
      // Fresnel effect
      float fresnel = pow(1.0 - dot(viewDir, normal), fresnelPower);
      
      // Scanline effect
      float scanline = sin(vPosition.y * scanlineSpacing + time * scanlineSpeed) * 0.5 + 0.5;
      
      // Color shifting
      vec3 colorShift = vec3(
        sin(time * 0.5 + vUv.x * 5.0) * 0.5 + 0.5,
        cos(time * 0.3 + vUv.y * 5.0) * 0.5 + 0.5,
        sin(time * 0.7 + vUv.x + vUv.y) * 0.5 + 0.5
      );
      
      // Combine effects
      vec3 finalColor = hologramColor * colorShift * fresnel * scanline * hologramIntensity;
      
      // Add some glow
      vec3 glowColor = hologramColor * fresnel * 0.3;
      finalColor += glowColor;
      
      // Set alpha based on fresnel for edge glow
      float alpha = fresnel * 0.8 + 0.2;
      
      gl_FragColor = vec4(finalColor, alpha);
    }
  `;
  
  // Shader material
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        time: { value: 0 },
        viewDirection: { value: new THREE.Vector3(0, 0, 1) },
        intensity: { value: intensity },
        hologramIntensity: { value: 1.0 },
        hologramColor: { value: colorObj },
        scanlineSpeed: { value: scanlineSpeed },
        scanlineSpacing: { value: scanlineSpacing },
        fresnelPower: { value: fresnelPower },
        displacementIntensity: { value: 0.1 }
      },
      transparent: true,
      side: THREE.DoubleSide
    });
  }, [colorObj, intensity, scanlineSpeed, scanlineSpacing, fresnelPower]);
  
  return material;
};

export default useHolographicShader;