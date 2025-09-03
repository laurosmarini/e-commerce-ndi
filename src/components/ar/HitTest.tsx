import React, { useState, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Hit test result interface
interface HitTestResult {
  position: THREE.Vector3;
  normal: THREE.Vector3;
  inputSource: XRInputSource;
}

// Hit test props
interface HitTestProps {
  onHit?: (result: HitTestResult) => void;
  enabled?: boolean;
}

const HitTest: React.FC<HitTestProps> = ({
  onHit,
  enabled = true
}) => {
  const { gl } = useThree();
  const hitTestSourceRef = useRef<XRHitTestSource | null>(null);
  const referenceSpaceRef = useRef<XRReferenceSpace | null>(null);
  
  // Set up hit test
  useEffect(() => {
    if (!enabled) return;
    
    const setupHitTest = async () => {
      try {
        const session = gl.xr?.getSession();
        if (!session) return;
        
        // Get reference space
        const referenceSpace = await session.requestReferenceSpace('local');
        referenceSpaceRef.current = referenceSpace;
        
        // Create hit test source
        const hitTestSource = await session.requestHitTestSource?.({
          space: referenceSpace
        });
        
        if (hitTestSource) {
          hitTestSourceRef.current = hitTestSource;
        }
      } catch (err) {
        console.error('Failed to set up hit test:', err);
      }
    };
    
    setupHitTest();
    
    return () => {
      if (hitTestSourceRef.current) {
        hitTestSourceRef.current.cancel();
        hitTestSourceRef.current = null;
      }
    };
  }, [gl, enabled]);
  
  // Process hit test results
  useEffect(() => {
    if (!enabled || !onHit) return;
    
    const processHitTest = (frame: XRFrame) => {
      if (!hitTestSourceRef.current || !referenceSpaceRef.current) return;
      
      // Get hit test results
      const hitTestResults = frame.getHitTestResults(hitTestSourceRef.current);
      
      // Process first result
      if (hitTestResults.length > 0) {
        const hit = hitTestResults[0];
        const pose = hit.getPose(referenceSpaceRef.current);
        
        if (pose) {
          const position = new THREE.Vector3(
            pose.transform.position.x,
            pose.transform.position.y,
            pose.transform.position.z
          );
          
          const normal = new THREE.Vector3(
            pose.transform.orientation.x,
            pose.transform.orientation.y,
            pose.transform.orientation.z
          );
          
          onHit({
            position,
            normal,
            inputSource: hit.inputSource
          });
        }
      }
    };
    
    // Add frame loop
    const session = gl.xr?.getSession();
    if (session) {
      const onXRFrame = (time: DOMHighResTimeStamp, frame: XRFrame) => {
        processHitTest(frame);
      };
      
      session.addEventListener('XRFrame', onXRFrame as any);
      
      return () => {
        session.removeEventListener('XRFrame', onXRFrame as any);
      };
    }
  }, [gl, onHit, enabled]);
  
  return null;
};

export default HitTest;