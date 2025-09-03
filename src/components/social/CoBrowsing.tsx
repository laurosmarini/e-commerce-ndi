import React, { useState, useEffect, useRef } from 'react';
import coBrowsingService, { 
  CoBrowsingEvent, 
  BrowsingState 
} from './CoBrowsingService';
import realTimeCollaborationService, { UserPresence } from './RealTimeCollaborationService';
import productManagementService, { Product } from '../ecommerce/ProductManagementService';

// Co-browsing component props
interface CoBrowsingProps {
  roomId: string;
  userId: string;
  username: string;
  onProductSelect?: (product: Product) => void;
  onPageNavigate?: (url: string) => void;
}

// Co-browsing component
const CoBrowsing: React.FC<CoBrowsingProps> = ({ 
  roomId, 
  userId, 
  username,
  onProductSelect,
  onPageNavigate
}) => {
  const [participants, setParticipants] = useState<UserPresence[]>([]);
  const [userStates, setUserStates] = useState<Map<string, BrowsingState>>(new Map());
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  // Initialize co-browsing
  useEffect(() => {
    const initializeCoBrowsing = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Join co-browsing room
        await coBrowsingService.joinRoom(roomId, userId);
        
        // Load participants
        const participants = await realTimeCollaborationService.getRoomParticipants(roomId);
        setParticipants(participants);
        
        // Load user states
        const states = coBrowsingService.getAllUserStates();
        setUserStates(states);
        
        setIsLoading(false);
        
        // Subscribe to co-browsing events
        coBrowsingService.subscribe('page-navigate', handlePageNavigate);
        coBrowsingService.subscribe('product-select', handleProductSelect);
        coBrowsingService.subscribe('scroll-change', handleScrollChange);
        coBrowsingService.subscribe('viewport-resize', handleViewportResize);
        coBrowsingService.subscribe('user-sync', handleUserSync);
        
        // Subscribe to collaboration events
        realTimeCollaborationService.subscribe('user-joined', handleUserJoined);
        realTimeCollaborationService.subscribe('user-left', handleUserLeft);
        
      } catch (err) {
        console.error('Failed to initialize co-browsing:', err);
        setError('Failed to initialize co-browsing. Please try again.');
        setIsLoading(false);
      }
    };
    
    initializeCoBrowsing();
    
    // Clean up
    return () => {
      // Unsubscribe from co-browsing events
      coBrowsingService.unsubscribe('page-navigate', handlePageNavigate);
      coBrowsingService.unsubscribe('product-select', handleProductSelect);
      coBrowsingService.unsubscribe('scroll-change', handleScrollChange);
      coBrowsingService.unsubscribe('viewport-resize', handleViewportResize);
      coBrowsingService.unsubscribe('user-sync', handleUserSync);
      
      // Unsubscribe from collaboration events
      realTimeCollaborationService.unsubscribe('user-joined', handleUserJoined);
      realTimeCollaborationService.unsubscribe('user-left', handleUserLeft);
      
      // Leave room
      coBrowsingService.leaveRoom(roomId);
    };
  }, [roomId, userId, username]);
  
  // Handle page navigate
  const handlePageNavigate = (event: CoBrowsingEvent) => {
    console.log('Co-browsing: Page navigate', event);
    
    // Update user state
    const states = coBrowsingService.getAllUserStates();
    setUserStates(states);
    
    // Notify parent
    if (onPageNavigate && event.userId !== userId) {
      onPageNavigate(event.data.url);
    }
  };
  
  // Handle product select
  const handleProductSelect = (event: CoBrowsingEvent) => {
    console.log('Co-browsing: Product select', event);
    
    // Update user state
    const states = coBrowsingService.getAllUserStates();
    setUserStates(states);
    
    // Find product
    const product = productManagementService.getProduct(event.data.productId);
    if (product) {
      setSelectedProduct(product);
      
      // Notify parent if not self
      if (onProductSelect && event.userId !== userId) {
        onProductSelect(product);
      }
    }
  };
  
  // Handle scroll change
  const handleScrollChange = (event: CoBrowsingEvent) => {
    console.log('Co-browsing: Scroll change', event);
    
    // Update user state
    const states = coBrowsingService.getAllUserStates();
    setUserStates(states);
  };
  
  // Handle viewport resize
  const handleViewportResize = (event: CoBrowsingEvent) => {
    console.log('Co-browsing: Viewport resize', event);
    
    // Update user state
    const states = coBrowsingService.getAllUserStates();
    setUserStates(states);
  };
  
  // Handle user sync
  const handleUserSync = (event: CoBrowsingEvent) => {
    console.log('Co-browsing: User sync', event);
    
    // Update user states
    const states = coBrowsingService.getAllUserStates();
    setUserStates(states);
  };
  
  // Handle user joined
  const handleUserJoined = (event: any) => {
    console.log('Co-browsing: User joined', event);
    
    // Refresh participants
    realTimeCollaborationService.getRoomParticipants(roomId).then(setParticipants);
  };
  
  // Handle user left
  const handleUserLeft = (event: any) => {
    console.log('Co-browsing: User left', event);
    
    // Refresh participants
    realTimeCollaborationService.getRoomParticipants(roomId).then(setParticipants);
    
    // Remove user state
    const states = coBrowsingService.getAllUserStates();
    setUserStates(states);
  };
  
  // Handle iframe load
  const handleIframeLoad = () => {
    console.log('Co-browsing: Iframe loaded');
  };
  
  // Handle iframe error
  const handleIframeError = () => {
    console.error('Co-browsing: Iframe error');
    setError('Failed to load shared browsing content');
  };
  
  // Navigate to URL
  const navigateToUrl = (url: string) => {
    coBrowsingService.navigateToPage(url);
  };
  
  // Select product
  const selectProduct = (productId: string) => {
    coBrowsingService.selectProduct(productId);
  };
  
  // Scroll to position
  const scrollToPosition = (position: number) => {
    coBrowsingService.scrollToPosition(position);
  };
  
  // Render loading state
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#050512',
        color: '#00F3FF'
      }}>
        <div>
          <div style={{ 
            fontSize: '24px',
            marginBottom: '10px'
          }}>
            🌐
          </div>
          <div>Initializing co-browsing...</div>
        </div>
      </div>
    );
  }
  
  // Render error state
  if (error) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#050512',
        color: '#dc3545'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            fontSize: '48px',
            marginBottom: '20px'
          }}>
            ❌
          </div>
          <div style={{ 
            fontSize: '24px',
            marginBottom: '20px'
          }}>
            Error
          </div>
          <div style={{ 
            marginBottom: '30px'
          }}>
            {error}
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '12px 24px',
              backgroundColor: '#00F3FF',
              color: '#000',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      backgroundColor: '#050512',
      color: '#ffffff'
    }}>
      {/* Main browsing area */}
      <div style={{
        flex: 1,
        position: 'relative'
      }}>
        {/* Iframe for shared browsing */}
        <iframe
          ref={iframeRef}
          src="/"
          style={{
            width: '100%',
            height: '100%',
            border: 'none'
          }}
          onLoad={handleIframeLoad}
          onError={handleIframeError}
        />
        
        {/* Participant overlays */}
        {Array.from(userStates.entries()).map(([userId, state]) => {
          if (userId === this.userId) return null;
          
          const participant = participants.find(p => p.userId === userId);
          if (!participant) return null;
          
          return (
            <div
              key={userId}
              style={{
                position: 'absolute',
                left: '20px',
                top: `${20 + participants.findIndex(p => p.userId === userId) * 60}px`,
                backgroundColor: 'rgba(0, 243, 255, 0.9)',
                color: '#000',
                padding: '10px 15px',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: 'bold',
                zIndex: 1000,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <div style={{
                width: '24px',
                height: '24px',
                backgroundColor: '#000',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold'
              }}>
                {participant.username.charAt(0).toUpperCase()}
              </div>
              <div>{participant.username}</div>
              <div style={{
                fontSize: '12px',
                opacity: 0.8
              }}>
                {state.currentProduct ? 'Viewing product' : `On ${state.currentPage}`}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Sidebar */}
      <div style={{
        width: '300px',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderLeft: '1px solid rgba(0, 243, 255, 0.3)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Participants panel */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h3 style={{ 
            margin: '0 0 15px 0',
            color: '#00F3FF'
          }}>
            Participants ({participants.length})
          </h3>
          <div style={{ 
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            {participants.map((participant) => (
              <div
                key={participant.userId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '6px'
                }}
              >
                <div style={{
                  width: '30px',
                  height: '30px',
                  backgroundColor: '#00F3FF',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '10px',
                  fontWeight: 'bold',
                  color: '#000'
                }}>
                  {participant.username.charAt(0).toUpperCase()}
                </div>
                <div style={{ 
                  flex: 1
                }}>
                  <div style={{ 
                    fontWeight: 'bold',
                    fontSize: '14px'
                  }}>
                    {participant.username}
                  </div>
                  <div style={{ 
                    fontSize: '12px',
                    color: participant.status === 'online' ? '#28a745' : '#ffc107'
                  }}>
                    {participant.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Browsing activity */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h3 style={{ 
            margin: '0 0 15px 0',
            color: '#00F3FF'
          }}>
            Activity
          </h3>
          <div style={{ 
            maxHeight: '200px',
            overflowY: 'auto'
          }}>
            {Array.from(userStates.entries()).map(([userId, state]) => {
              const participant = participants.find(p => p.userId === userId);
              if (!participant) return null;
              
              return (
                <div
                  key={userId}
                  style={{
                    padding: '10px',
                    marginBottom: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '6px',
                    fontSize: '12px'
                  }}
                >
                  <div style={{ 
                    fontWeight: 'bold',
                    marginBottom: '5px'
                  }}>
                    {participant.username}
                  </div>
                  <div style={{ 
                    color: '#cccccc',
                    marginBottom: '3px'
                  }}>
                    {state.currentProduct 
                      ? `Viewing product #${state.currentProduct}`
                      : `On ${state.currentPage}`
                    }
                  </div>
                  <div style={{ 
                    color: '#999',
                    fontSize: '11px'
                  }}>
                    {new Date(state.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Product details panel */}
        {selectedProduct && (
          <div style={{
            padding: '20px'
          }}>
            <h3 style={{ 
              margin: '0 0 15px 0',
              color: '#00F3FF'
            }}>
              {selectedProduct.name}
            </h3>
            <p style={{ 
              fontSize: '14px',
              lineHeight: '1.6',
              marginBottom: '15px',
              color: '#cccccc'
            }}>
              {selectedProduct.description.substring(0, 100)}...
            </p>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '15px'
            }}>
              <span style={{ 
                fontSize: '20px',
                fontWeight: 'bold',
                color: '#00F3FF'
              }}>
                ${selectedProduct.price.toFixed(2)} {selectedProduct.currency}
              </span>
              <button
                onClick={() => {
                  if (onProductSelect) {
                    onProductSelect(selectedProduct);
                  }
                }}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '12px'
                }}
              >
                View Details
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoBrowsing;