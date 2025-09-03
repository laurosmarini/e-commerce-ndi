import React from 'react';
import useHolographicShader from './useHolographicShader';

// Material variant types
type MaterialVariant = 
  | 'cyberpunk'
  | 'minimal'
  | 'biophilic'
  | 'retro';

// Material variant props
interface MaterialVariantProps {
  variant: MaterialVariant;
  children: React.ReactNode;
}

// Material variant configurations
const VARIANT_CONFIGS = {
  cyberpunk: {
    color: '#00F3FF',
    intensity: 1.5,
    scanlineSpeed: 15.0,
    scanlineSpacing: 40.0,
    fresnelPower: 2.0
  },
  minimal: {
    color: '#FFFFFF',
    intensity: 0.8,
    scanlineSpeed: 5.0,
    scanlineSpacing: 100.0,
    fresnelPower: 4.0
  },
  biophilic: {
    color: '#00FFA3',
    intensity: 1.2,
    scanlineSpeed: 8.0,
    scanlineSpacing: 60.0,
    fresnelPower: 2.5
  },
  retro: {
    color: '#FF00E4',
    intensity: 1.3,
    scanlineSpeed: 12.0,
    scanlineSpacing: 30.0,
    fresnelPower: 3.5
  }
};

const MaterialVariant: React.FC<MaterialVariantProps> = ({ 
  variant, 
  children 
}) => {
  // Get configuration for variant
  const config = VARIANT_CONFIGS[variant] || VARIANT_CONFIGS.cyberpunk;
  
  // Create holographic material with variant config
  const material = useHolographicShader(config);
  
  // Clone children with the material
  return (
    <>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, { material });
        }
        return child;
      })}
    </>
  );
};

export default MaterialVariant;