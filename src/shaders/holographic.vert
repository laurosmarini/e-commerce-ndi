// Holographic vertex shader
uniform float time;
uniform float displacementIntensity;

attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;

varying vec3 vPosition;
varying vec3 vNormal;
varying vec2 vUv;

void main() {
    // Pass through attributes
    vPosition = position;
    vNormal = normal;
    vUv = uv;
    
    // Simple displacement effect
    vec3 displacedPosition = position + normal * sin(time * 2.0 + position.x * 10.0) * displacementIntensity;
    
    // Calculate final position
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPosition, 1.0);
}