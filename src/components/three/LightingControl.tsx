import React, { useState } from 'react';
import * as THREE from 'three';

// Lighting control props
interface LightingControlProps {
  onLightingChange?: (settings: {
    intensity: number;
    color: string;
    temperature: number;
    shadows: boolean;
  }) => void;
}

const LightingControl: React.FC<LightingControlProps> = ({
  onLightingChange
}) => {
  const [intensity, setIntensity] = useState(1);
  const [color, setColor] = useState('#ffffff');
  const [temperature, setTemperature] = useState(6500); // Kelvin
  const [shadows, setShadows] = useState(true);
  
  // Handle intensity change
  const handleIntensityChange = (value: number) => {
    setIntensity(value);
    if (onLightingChange) {
      onLightingChange({ intensity: value, color, temperature, shadows });
    }
  };
  
  // Handle color change
  const handleColorChange = (value: string) => {
    setColor(value);
    if (onLightingChange) {
      onLightingChange({ intensity, color: value, temperature, shadows });
    }
  };
  
  // Handle temperature change
  const handleTemperatureChange = (value: number) => {
    setTemperature(value);
    if (onLightingChange) {
      onLightingChange({ intensity, color, temperature: value, shadows });
    }
  };
  
  // Handle shadows change
  const handleShadowsChange = (value: boolean) => {
    setShadows(value);
    if (onLightingChange) {
      onLightingChange({ intensity, color, temperature, shadows: value });
    }
  };
  
  // Convert Kelvin to RGB color
  const kelvinToRgb = (kelvin: number): string => {
    // Simple approximation
    if (kelvin < 9000) {
      const t = kelvin / 1000;
      const r = 255;
      const g = Math.min(255, Math.max(0, 90 * t - 200));
      const b = Math.min(255, Math.max(0, 100 * t - 300));
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      const t = kelvin / 1000;
      const r = Math.min(255, Math.max(0, 80 * t - 300));
      const g = Math.min(255, Math.max(0, 70 * t - 200));
      const b = 255;
      return `rgb(${r}, ${g}, ${b})`;
    }
  };
  
  return (
    <div style={{
      position: 'absolute',
      right: '20px',
      bottom: '20px',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      padding: '15px',
      borderRadius: '8px',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      zIndex: 1000,
      width: '250px'
    }}>
      <h3 style={{ margin: '0 0 15px 0' }}>Lighting Controls</h3>
      
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px' }}>
          Intensity: {intensity.toFixed(1)}
        </label>
        <input
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={intensity}
          onChange={(e) => handleIntensityChange(parseFloat(e.target.value))}
          style={{ width: '100%' }}
        />
      </div>
      
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px' }}>
          Color Temperature: {temperature}K
        </label>
        <input
          type="range"
          min="1000"
          max="12000"
          step="100"
          value={temperature}
          onChange={(e) => handleTemperatureChange(parseInt(e.target.value))}
          style={{ width: '100%' }}
        />
        <div style={{ 
          height: '20px', 
          background: `linear-gradient(to right, ${kelvinToRgb(1000)}, ${kelvinToRgb(6500)}, ${kelvinToRgb(12000)})`,
          borderRadius: '3px',
          marginTop: '5px'
        }} />
      </div>
      
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px' }}>
          Custom Color:
        </label>
        <input
          type="color"
          value={color}
          onChange={(e) => handleColorChange(e.target.value)}
          style={{ width: '100%', height: '40px' }}
        />
      </div>
      
      <div>
        <label style={{ display: 'flex', alignItems: 'center' }}>
          <input
            type="checkbox"
            checked={shadows}
            onChange={(e) => handleShadowsChange(e.target.checked)}
            style={{ marginRight: '8px' }}
          />
          Enable Shadows
        </label>
      </div>
    </div>
  );
};

export default LightingControl;