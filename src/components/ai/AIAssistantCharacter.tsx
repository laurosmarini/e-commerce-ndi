import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// AI assistant character props
interface AIAssistantCharacterProps {
  position?: [number, number, number];
  scale?: [number, number, number];
  onGesture?: (gesture: string) => void;
  isListening?: boolean;
  isSpeaking?: boolean;
}

const AIAssistantCharacter: React.FC<AIAssistantCharacterProps> = ({
  position = [0, 0, 0],
  scale = [1, 1, 1],
  onGesture,
  isListening = false,
  isSpeaking = false
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Mesh>(null);
  const eyeLeftRef = useRef<THREE.Mesh>(null);
  const eyeRightRef = useRef<THREE.Mesh>(null);
  const mouthRef = useRef<THREE.Mesh>(null);
  
  const [blinkTimer, setBlinkTimer] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  
  // Animation loop
  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    // Gentle floating animation
    groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.05;
    
    // Subtle rotation
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    
    // Handle blinking
    setBlinkTimer(prev => prev + delta);
    
    if (blinkTimer > 3 && !isBlinking) {
      setIsBlinking(true);
      setBlinkTimer(0);
      
      // Reset blink after short duration
      setTimeout(() => setIsBlinking(false), 100);
    }
    
    // Handle listening animation
    if (headRef.current) {
      if (isListening) {
        headRef.current.scale.y = 1.05;
      } else {
        headRef.current.scale.y = 1;
      }
    }
    
    // Handle speaking animation
    if (mouthRef.current) {
      if (isSpeaking) {
        const scale = 0.8 + Math.sin(state.clock.elapsedTime * 10) * 0.2;
        mouthRef.current.scale.set(scale, scale, scale);
      } else {
        mouthRef.current.scale.set(1, 1, 1);
      }
    }
  });
  
  // Handle gesture recognition
  const handleGesture = (gesture: string) => {
    if (onGesture) {
      onGesture(gesture);
    }
    
    // Add visual feedback for gestures
    if (groupRef.current) {
      // Temporary scale change for visual feedback
      const originalScale = groupRef.current.scale.clone();
      groupRef.current.scale.multiplyScalar(1.1);
      
      setTimeout(() => {
        if (groupRef.current) {
          groupRef.current.scale.copy(originalScale);
        }
      }, 200);
    }
  };
  
  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Body */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 1, 16]} />
        <meshStandardMaterial color="#00F3FF" metalness={0.7} roughness={0.3} />
      </mesh>
      
      {/* Head */}
      <mesh ref={headRef} position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial color="#00F3FF" metalness={0.7} roughness={0.3} />
      </mesh>
      
      {/* Eyes */}
      <mesh 
        ref={eyeLeftRef} 
        position={[-0.1, 0.35, 0.2]} 
        scale={isBlinking ? [1, 0.1, 1] : [1, 1, 1]}
      >
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="#000" />
      </mesh>
      
      <mesh 
        ref={eyeRightRef} 
        position={[0.1, 0.35, 0.2]} 
        scale={isBlinking ? [1, 0.1, 1] : [1, 1, 1]}
      >
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="#000" />
      </mesh>
      
      {/* Mouth */}
      <mesh ref={mouthRef} position={[0, 0.2, 0.2]}>
        <boxGeometry args={[0.15, 0.05, 0.05]} />
        <meshStandardMaterial color="#000" />
      </mesh>
      
      {/* Antenna */}
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
        <meshStandardMaterial color="#00F3FF" emissive="#00F3FF" emissiveIntensity={0.5} />
      </mesh>
      
      {/* Glowing tip */}
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial 
          color="#00F3FF" 
          emissive="#00F3FF" 
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  );
};

export default AIAssistantCharacter;