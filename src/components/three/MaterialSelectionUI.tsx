import React, { useState } from 'react';

// Material option interface
interface MaterialOption {
  id: string;
  name: string;
  color: string;
  roughness: number;
  metalness: number;
  texture?: string;
}

// Material selection UI props
interface MaterialSelectionUIProps {
  materials: MaterialOption[];
  selectedMaterial: string;
  onMaterialChange: (materialId: string) => void;
}

const MaterialSelectionUI: React.FC<MaterialSelectionUIProps> = ({
  materials,
  selectedMaterial,
  onMaterialChange
}) => {
  return (
    <div style={{
      position: 'absolute',
      right: '20px',
      top: '20px',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      padding: '15px',
      borderRadius: '8px',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      zIndex: 1000,
      width: '200px'
    }}>
      <h3 style={{ margin: '0 0 10px 0' }}>Materials</h3>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr', 
        gap: '10px' 
      }}>
        {materials.map((material) => (
          <div
            key={material.id}
            onClick={() => onMaterialChange(material.id)}
            style={{
              padding: '10px',
              backgroundColor: selectedMaterial === material.id 
                ? 'rgba(0, 243, 255, 0.3)' 
                : 'rgba(255, 255, 255, 0.1)',
              border: `2px solid ${selectedMaterial === material.id ? '#00F3FF' : 'transparent'}`,
              borderRadius: '4px',
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'all 0.2s ease'
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                backgroundColor: material.color,
                borderRadius: '50%',
                margin: '0 auto 5px',
                border: '1px solid rgba(255, 255, 255, 0.3)'
              }}
            />
            <div style={{ fontSize: '12px' }}>{material.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MaterialSelectionUI;