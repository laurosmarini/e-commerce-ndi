import React, { useState, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Surface detection props
interface SurfaceDetectionProps {
  onSurfaceDetected?: (plane: {
    position: THREE.Vector3;
    normal: THREE.Vector3;
    dimensions: { width: number; height: number };
  }) => void;
  enabled?: boolean;
}

const SurfaceDetection: React.FC<SurfaceDetectionProps> = ({
  onSurfaceDetected,
  enabled = true
}) => {
  const { gl } = useThree();
  const [detectedPlanes, setDetectedPlanes] = useState<Set<XRPlane>>(new Set());
  
  // Set up plane detection
  useEffect(() => {
    if (!enabled) return;
    
    const setupPlaneDetection = async () => {
      try {
        const session = gl.xr?.getSession();
        if (!session) return;
        
        // Check if plane detection is supported
        if (!('detectedPlanes' in session)) {
          console.warn('Plane detection not supported');
          return;
        }
        
        // Listen for plane changes
        const handlePlaneChanges = () => {
          const planes = (session as any).detectedPlanes;
          if (!planes) return;
          
          // Update detected planes
          setDetectedPlanes(new Set(planes));
          
          // Process each plane
          planes.forEach((plane: XRPlane) => {
            if (plane.polygon && plane.polygon.length > 0) {
              // Calculate plane properties
              const position = new THREE.Vector3(
                plane.planeSpace.transform.position.x,
                plane.planeSpace.transform.position.y,
                plane.planeSpace.transform.position.z
              );
              
              const normal = new THREE.Vector3(
                plane.orientation.x,
                plane.orientation.y,
                plane.orientation.z
              );
              
              // Calculate approximate dimensions
              let minX = Infinity, maxX = -Infinity;
              let minZ = Infinity, maxZ = -Infinity;
              
              plane.polygon.forEach((point) => {
                minX = Math.min(minX, point.x);
                maxX = Math.max(maxX, point.x);
                minZ = Math.min(minZ, point.z);
                maxZ = Math.max(maxZ, point.z);
              });
              
              const dimensions = {
                width: maxX - minX,
                height: maxZ - minZ
              };
              
              if (onSurfaceDetected) {
                onSurfaceDetected({
                  position,
                  normal,
                  dimensions
                });
              }
            }
          });
        };
        
        // Add event listener
        session.addEventListener('planeschanged', handlePlaneChanges);
        
        return () => {
          session.removeEventListener('planeschanged', handlePlaneChanges);
        };
      } catch (err) {
        console.error('Failed to set up plane detection:', err);
      }
    };
    
    setupPlaneDetection();
  }, [gl, onSurfaceDetected, enabled]);
  
  return null;
};

export default SurfaceDetection;