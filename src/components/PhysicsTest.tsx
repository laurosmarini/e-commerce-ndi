import React, { useState, useEffect, useRef } from 'react';

// We'll dynamically import the physics module
let PhysicsModule: any = null;

const PhysicsTest: React.FC = () => {
  const [initialized, setInitialized] = useState(false);
  const [message, setMessage] = useState('');
  const [bodyPosition, setBodyPosition] = useState({ x: 0, y: 0, z: 0 });
  const bodyRef = useRef<any>(null);
  
  useEffect(() => {
    // Initialize the physics module
    const initialize = async () => {
      try {
        // Dynamically import the physics module
        PhysicsModule = await import('../lib/cpp-modules/physics');
        setInitialized(true);
        setMessage('Physics module initialized successfully!');
      } catch (error) {
        console.error('Error initializing physics module:', error);
        setMessage('Error initializing physics module');
      }
    };
    
    initialize();
  }, []);
  
  const createRigidBody = () => {
    if (initialized && PhysicsModule) {
      try {
        // Create a rigid body with mass 1.0 and not static
        bodyRef.current = PhysicsModule.createRigidBody(1.0, false);
        setMessage('Rigid body created successfully!');
      } catch (error) {
        console.error('Error creating rigid body:', error);
        setMessage('Error creating rigid body');
      }
    }
  };
  
  const applyForce = () => {
    if (initialized && PhysicsModule && bodyRef.current) {
      try {
        // Apply a force to the rigid body
        PhysicsModule.applyForceToRigidBody(bodyRef.current, 0, 10, 0);
        setMessage('Force applied to rigid body!');
      } catch (error) {
        console.error('Error applying force:', error);
        setMessage('Error applying force');
      }
    }
  };
  
  const updatePhysics = () => {
    if (initialized && PhysicsModule && bodyRef.current) {
      try {
        // Update the physics simulation
        PhysicsModule.updateRigidBody(bodyRef.current, 0.016); // 60 FPS
        
        // Get the updated position
        const x = PhysicsModule._malloc(4);
        const y = PhysicsModule._malloc(4);
        const z = PhysicsModule._malloc(4);
        
        PhysicsModule.getRigidBodyPosition(bodyRef.current, x, y, z);
        
        const posX = PhysicsModule.getValue(x, 'float');
        const posY = PhysicsModule.getValue(y, 'float');
        const posZ = PhysicsModule.getValue(z, 'float');
        
        PhysicsModule._free(x);
        PhysicsModule._free(y);
        PhysicsModule._free(z);
        
        setBodyPosition({ x: posX, y: posY, z: posZ });
        setMessage(`Physics updated. Position: (${posX.toFixed(2)}, ${posY.toFixed(2)}, ${posZ.toFixed(2)})`);
      } catch (error) {
        console.error('Error updating physics:', error);
        setMessage('Error updating physics');
      }
    }
  };
  
  const checkCollision = () => {
    if (initialized && PhysicsModule) {
      try {
        // Check collision between two spheres
        const result = PhysicsModule.checkSphereCollision(0, 0, 0, 1, 1, 1, 1, 1);
        setMessage(`Collision check result: ${result ? 'Collision detected' : 'No collision'}`);
      } catch (error) {
        console.error('Error checking collision:', error);
        setMessage('Error checking collision');
      }
    }
  };
  
  return (
    <div style={{ padding: '20px' }}>
      <h1>C++ Physics Module Test</h1>
      <p>{message}</p>
      
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button onClick={createRigidBody} disabled={!initialized}>
          Create Rigid Body
        </button>
        <button onClick={applyForce} disabled={!initialized || !bodyRef.current}>
          Apply Force
        </button>
        <button onClick={updatePhysics} disabled={!initialized || !bodyRef.current}>
          Update Physics
        </button>
        <button onClick={checkCollision} disabled={!initialized}>
          Check Collision
        </button>
      </div>
      
      <div style={{ marginTop: '20px' }}>
        <h2>Rigid Body Position</h2>
        <p>X: {bodyPosition.x.toFixed(2)}</p>
        <p>Y: {bodyPosition.y.toFixed(2)}</p>
        <p>Z: {bodyPosition.z.toFixed(2)}</p>
      </div>
    </div>
  );
};

export default PhysicsTest;