// Holographic fragment shader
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