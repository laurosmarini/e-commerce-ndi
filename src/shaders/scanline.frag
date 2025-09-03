// Scanline fragment shader
uniform float time;
uniform vec2 resolution;
uniform vec3 scanlineColor;
uniform float scanlineSpeed;
uniform float scanlineDensity;

varying vec2 vUv;

void main() {
    // Create scanline effect
    float scanline = mod(vUv.y * resolution.y + time * scanlineSpeed, scanlineDensity);
    scanline = step(0.5, scanline);
    
    // Create horizontal interference
    float interference = sin(vUv.x * 50.0 + time * 3.0) * 0.5 + 0.5;
    
    // Combine effects
    vec3 color = mix(vec3(0.0), scanlineColor, scanline * interference);
    
    gl_FragColor = vec4(color, 0.7);
}