import React, { useState, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

// WebXR manager props
interface WebXRManagerProps {
  onSessionStart?: () => void;
  onSessionEnd?: () => void;
  onError?: (error: string) => void;
}

const WebXRManager: React.FC<WebXRManagerProps> = ({
  onSessionStart,
  onSessionEnd,
  onError
}) => {
  const { gl, scene, camera } = useThree();
  const [isARSession, setIsARSession] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  
  // Check WebXR support
  useEffect(() => {
    if ('xr' in navigator) {
      navigator.xr?.isSessionSupported('immersive-ar').then((supported) => {
        setIsSupported(supported);
      }).catch((err) => {
        if (onError) {
          onError(`WebXR support check failed: ${err.message}`);
        }
      });
    } else {
      if (onError) {
        onError('WebXR not supported in this browser');
      }
    }
  }, [onError]);
  
  // Start AR session
  const startARSession = async () => {
    if (!isSupported) {
      if (onError) {
        onError('AR not supported on this device');
      }
      return;
    }
    
    try {
      // Request AR session
      const session = await navigator.xr?.requestSession('immersive-ar', {
        requiredFeatures: ['hit-test']
      });
      
      if (session) {
        // Set up WebGL layer
        const layer = new XRWebGLLayer(session, gl);
        session.updateRenderState({ baseLayer: layer });
        
        // Set up reference space
        const referenceSpace = await session.requestReferenceSpace('local');
        
        // Set up hit test source
        const hitTestSource = await session.requestHitTestSource?.({
          space: referenceSpace
        });
        
        // Set up render loop
        session.requestAnimationFrame(function onXRFrame(time, frame) {
          if (!isARSession) return;
          
          session.requestAnimationFrame(onXRFrame);
          
          // Get pose
          const pose = frame.getViewerPose(referenceSpace);
          if (!pose) return;
          
          // Render frame
          for (const view of pose.views) {
            const viewport = layer.getViewport(view);
            if (viewport) {
              gl.viewport(viewport.x, viewport.y, viewport.width, viewport.height);
              camera.matrix.fromArray(view.transform.matrix);
              camera.updateMatrixWorld(true);
              gl.render(scene, camera);
            }
          }
        });
        
        setIsARSession(true);
        if (onSessionStart) {
          onSessionStart();
        }
      }
    } catch (err) {
      if (onError) {
        onError(`Failed to start AR session: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    }
  };
  
  // End AR session
  const endARSession = async () => {
    try {
      const session = gl.xr?.getSession();
      if (session) {
        await session.end();
        setIsARSession(false);
        if (onSessionEnd) {
          onSessionEnd();
        }
      }
    } catch (err) {
      if (onError) {
        onError(`Failed to end AR session: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    }
  };
  
  // Expose API through ref
  const api = {
    isSupported,
    isARSession,
    startARSession,
    endARSession
  };
  
  // Attach API to window for debugging
  useEffect(() => {
    (window as any).webXRManager = api;
    return () => {
      delete (window as any).webXRManager;
    };
  }, [api]);
  
  return (
    <div style={{
      position: 'absolute',
      top: '20px',
      right: '20px',
      zIndex: 1000
    }}>
      {isSupported && (
        <button
          onClick={isARSession ? endARSession : startARSession}
          style={{
            padding: '10px 15px',
            backgroundColor: isARSession ? '#ff4d4d' : '#00F3FF',
            color: isARSession ? '#fff' : '#000',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          {isARSession ? 'Exit AR' : 'Enter AR'}
        </button>
      )}
    </div>
  );
};

export default WebXRManager;