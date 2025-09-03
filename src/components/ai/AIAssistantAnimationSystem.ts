// Animation system for AI assistant
import * as THREE from 'three';

// Animation types
export type AnimationType = 
  | 'idle'
  | 'listening'
  | 'speaking'
  | 'thinking'
  | 'happy'
  | 'confused'
  | 'excited'
  | 'acknowledging';

// Animation keyframe
interface Keyframe {
  time: number;
  position?: THREE.Vector3;
  rotation?: THREE.Euler;
  scale?: THREE.Vector3;
  morphTargetInfluences?: number[];
}

// Animation clip
interface AnimationClip {
  name: string;
  duration: number;
  keyframes: Keyframe[];
}

// Animation system
class AIAssistantAnimationSystem {
  private clips: Map<string, AnimationClip> = new Map();
  private currentClip: AnimationClip | null = null;
  private currentTime: number = 0;
  private isPlaying: boolean = false;
  private loop: boolean = false;
  
  constructor() {
    this.initializeDefaultAnimations();
  }
  
  // Initialize default animations
  private initializeDefaultAnimations(): void {
    // Idle animation
    this.createClip('idle', 4, [
      { time: 0, position: new THREE.Vector3(0, 0, 0) },
      { time: 1, position: new THREE.Vector3(0, 0.02, 0) },
      { time: 2, position: new THREE.Vector3(0, 0, 0) },
      { time: 3, position: new THREE.Vector3(0, -0.01, 0) },
      { time: 4, position: new THREE.Vector3(0, 0, 0) }
    ]);
    
    // Listening animation
    this.createClip('listening', 2, [
      { time: 0, scale: new THREE.Vector3(1, 1, 1) },
      { time: 1, scale: new THREE.Vector3(1.05, 1.05, 1.05) },
      { time: 2, scale: new THREE.Vector3(1, 1, 1) }
    ]);
    
    // Speaking animation
    this.createClip('speaking', 1, [
      { time: 0, scale: new THREE.Vector3(1, 1, 1) },
      { time: 0.5, scale: new THREE.Vector3(1.1, 0.9, 1.1) },
      { time: 1, scale: new THREE.Vector3(1, 1, 1) }
    ]);
    
    // Thinking animation
    this.createClip('thinking', 3, [
      { time: 0, rotation: new THREE.Euler(0, 0, 0) },
      { time: 1, rotation: new THREE.Euler(0, 0.1, 0) },
      { time: 2, rotation: new THREE.Euler(0, -0.1, 0) },
      { time: 3, rotation: new THREE.Euler(0, 0, 0) }
    ]);
    
    // Happy animation
    this.createClip('happy', 2, [
      { time: 0, position: new THREE.Vector3(0, 0, 0) },
      { time: 1, position: new THREE.Vector3(0, 0.1, 0) },
      { time: 2, position: new THREE.Vector3(0, 0, 0) }
    ]);
    
    // Confused animation
    this.createClip('confused', 2, [
      { time: 0, rotation: new THREE.Euler(0, 0, 0) },
      { time: 1, rotation: new THREE.Euler(0, 0, 0.1) },
      { time: 2, rotation: new THREE.Euler(0, 0, 0) }
    ]);
  }
  
  // Create animation clip
  createClip(name: string, duration: number, keyframes: Keyframe[]): void {
    this.clips.set(name, { name, duration, keyframes });
  }
  
  // Play animation
  play(name: string, loop: boolean = false): void {
    const clip = this.clips.get(name);
    if (!clip) {
      console.warn(`Animation clip '${name}' not found`);
      return;
    }
    
    this.currentClip = clip;
    this.currentTime = 0;
    this.isPlaying = true;
    this.loop = loop;
  }
  
  // Stop animation
  stop(): void {
    this.isPlaying = false;
    this.currentClip = null;
  }
  
  // Update animation
  update(deltaTime: number, target: THREE.Object3D): void {
    if (!this.isPlaying || !this.currentClip) return;
    
    this.currentTime += deltaTime;
    
    // Check if animation is finished
    if (this.currentTime > this.currentClip.duration) {
      if (this.loop) {
        this.currentTime = 0;
      } else {
        this.isPlaying = false;
        return;
      }
    }
    
    // Interpolate keyframes
    const keyframes = this.currentClip.keyframes;
    for (let i = 0; i < keyframes.length - 1; i++) {
      const current = keyframes[i];
      const next = keyframes[i + 1];
      
      if (this.currentTime >= current.time && this.currentTime <= next.time) {
        const progress = (this.currentTime - current.time) / (next.time - current.time);
        
        // Interpolate position
        if (current.position && next.position) {
          const position = new THREE.Vector3().lerpVectors(
            current.position,
            next.position,
            progress
          );
          target.position.copy(position);
        }
        
        // Interpolate rotation
        if (current.rotation && next.rotation) {
          target.rotation.x = THREE.MathUtils.lerp(
            current.rotation.x,
            next.rotation.x,
            progress
          );
          target.rotation.y = THREE.MathUtils.lerp(
            current.rotation.y,
            next.rotation.y,
            progress
          );
          target.rotation.z = THREE.MathUtils.lerp(
            current.rotation.z,
            next.rotation.z,
            progress
          );
        }
        
        // Interpolate scale
        if (current.scale && next.scale) {
          const scale = new THREE.Vector3().lerpVectors(
            current.scale,
            next.scale,
            progress
          );
          target.scale.copy(scale);
        }
        
        break;
      }
    }
  }
  
  // Get current animation name
  getCurrentAnimation(): string | null {
    return this.currentClip ? this.currentClip.name : null;
  }
  
  // Check if animation is playing
  isAnimationPlaying(): boolean {
    return this.isPlaying;
  }
}

export default AIAssistantAnimationSystem;