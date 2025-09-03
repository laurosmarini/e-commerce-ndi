import React, { useState, useEffect } from 'react';

// Dynamic intensity controller props
interface DynamicIntensityControllerProps {
  initialValue?: number;
  min?: number;
  max?: number;
  step?: number;
  onChange?: (value: number) => void;
}

const DynamicIntensityController: React.FC<DynamicIntensityControllerProps> = ({
  initialValue = 1.0,
  min = 0.1,
  max = 2.0,
  step = 0.1,
  onChange
}) => {
  const [intensity, setIntensity] = useState(initialValue);
  
  // Handle intensity change
  const handleIntensityChange = (value: number) => {
    const clampedValue = Math.min(Math.max(value, min), max);
    setIntensity(clampedValue);
    
    if (onChange) {
      onChange(clampedValue);
    }
  };
  
  // Handle slider change
  const handleSliderChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleIntensityChange(parseFloat(event.target.value));
  };
  
  // Handle manual input
  const handleManualInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(event.target.value);
    if (!isNaN(value)) {
      handleIntensityChange(value);
    }
  };
  
  return (
    <div style={{
      position: 'absolute',
      bottom: '20px',
      left: '20px',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      padding: '15px',
      borderRadius: '8px',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      zIndex: 1000
    }}>
      <h3 style={{ margin: '0 0 10px 0' }}>Hologram Intensity</h3>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={intensity}
          onChange={handleSliderChange}
          style={{ width: '150px' }}
        />
        
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={intensity}
          onChange={handleManualInput}
          style={{
            width: '60px',
            padding: '5px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid #666',
            borderRadius: '4px',
            color: 'white'
          }}
        />
      </div>
      
      <div style={{ 
        marginTop: '10px', 
        fontSize: '12px', 
        color: '#ccc' 
      }}>
        Adjust the holographic effect intensity
      </div>
    </div>
  );
};

export default DynamicIntensityController;