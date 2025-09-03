import React, { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import realTimeCollaborationService, { 
  CollaborationEvent, 
  UserPresence, 
  RoomInfo, 
  ChatMessage, 
  CursorPosition 
} from './RealTimeCollaborationService';
import productManagementService, { Product } from '../ecommerce/ProductManagementService';
import shoppingCartService, { CartItem } from '../ecommerce/ShoppingCartService';

// Virtual showroom props
interface VirtualShowroomProps {
  roomId: string;
  userId: string;
  username: string;
  onLeave?: () => void;
  onProductSelect?: (product: Product) => void;
}

// Virtual showroom component
const VirtualShowroom: React.FC<VirtualShowroomProps> = ({ 
  roomId, 
  userId, 
  username,
  onLeave,
  onProductSelect
}) => {
  const [participants, setParticipants] = useState<UserPresence[]>([]);
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [cursors, setCursors] = useState<CursorPosition[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Initialize showroom
  useEffect(() => {
    const initializeShowroom = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Connect to collaboration service
        realTimeCollaborationService.connect(userId, username);
        
        // Join room
        await realTimeCollaborationService.joinRoom(roomId);
        
        // Load room info
        const info = await realTimeCollaborationService.getRoomInfo(roomId);
        setRoomInfo(info);
        
        // Load participants
        const participants = await realTimeCollaborationService.getRoomParticipants(roomId);
        setParticipants(participants);
        
        // Load products
        const allProducts = productManagementService.getProducts();
        setProducts(allProducts);
        
        // Load chat messages
        const messages = realTimeCollaborationService.getChatMessages();
        setChatMessages(messages);
        
        // Load cursors
        const cursorPositions = realTimeCollaborationService.getCursors();
        setCursors(cursorPositions);
        
        setIsLoading(false);
        
        // Subscribe to collaboration events
        realTimeCollaborationService.subscribe('user-joined', handleUserJoined);
        realTimeCollaborationService.subscribe('user-left', handleUserLeft);
        realTimeCollaborationService.subscribe('product-view', handleProductView);
        realTimeCollaborationService.subscribe('chat-message', handleChatMessage);
        realTimeCollaborationService.subscribe('cursor-move', handleCursorMove);
        
      } catch (err) {
        console.error('Failed to initialize showroom:', err);
        setError('Failed to initialize showroom. Please try again.');
        setIsLoading(false);
      }
    };
    
    initializeShowroom();
    
    // Clean up
    return () => {
      realTimeCollaborationService.unsubscribe('user-joined', handleUserJoined);
      realTimeCollaborationService.unsubscribe('user-left', handleUserLeft);
      realTimeCollaborationService.unsubscribe('product-view', handleProductView);
      realTimeCollaborationService.unsubscribe('chat-message', handleChatMessage);
      realTimeCollaborationService.unsubscribe('cursor-move', handleCursorMove);
      
      // Leave room
      realTimeCollaborationService.leaveRoom(roomId);
    };
  }, [roomId, userId, username]);
  
  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);
  
  // Handle user joined
  const handleUserJoined = (event: CollaborationEvent) => {
    console.log('User joined:', event);
    
    // Refresh participants list
    realTimeCollaborationService.getRoomParticipants(roomId).then(setParticipants);
  };
  
  // Handle user left
  const handleUserLeft = (event: CollaborationEvent) => {
    console.log('User left:', event);
    
    // Refresh participants list
    realTimeCollaborationService.getRoomParticipants(roomId).then(setParticipants);
  };
  
  // Handle product view
  const handleProductView = (event: CollaborationEvent) => {
    console.log('Product view:', event);
    
    // Find product
    const product = productManagementService.getProduct(event.data.productId);
    if (product) {
      setSelectedProduct(product);
      if (onProductSelect) {
        onProductSelect(product);
      }
    }
  };
  
  // Handle chat message
  const handleChatMessage = (event: CollaborationEvent) => {
    console.log('Chat message:', event);
    
    // Add message to chat
    const messages = realTimeCollaborationService.getChatMessages();
    setChatMessages(messages);
  };
  
  // Handle cursor move
  const handleCursorMove = (event: CollaborationEvent) => {
    console.log('Cursor move:', event);
    
    // Update cursors
    const cursorPositions = realTimeCollaborationService.getCursors();
    setCursors(cursorPositions);
  };
  
  // Handle send message
  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    
    realTimeCollaborationService.sendChatMessage(newMessage);
    setNewMessage('');
  };
  
  // Handle key press in chat
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  // Handle product click
  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    if (onProductSelect) {
      onProductSelect(product);
    }
    
    // Notify other users
    realTimeCollaborationService.sendProductView(product.id);
  };
  
  // Handle add to cart
  const handleAddToCart = (product: Product) => {
    try {
      shoppingCartService.addItem(userId, product.id, 1);
      alert(`${product.name} added to your cart!`);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      alert('Failed to add product to cart. Please try again.');
    }
  };
  
  // Handle leave room
  const handleLeaveRoom = () => {
    realTimeCollaborationService.leaveRoom(roomId);
    if (onLeave) {
      onLeave();
    }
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
            🏗️
          </div>
          <div>Entering virtual showroom...</div>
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
            onClick={handleLeaveRoom}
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
            Leave Showroom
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
      {/* 3D Showroom */}
      <div style={{
        flex: 1,
        position: 'relative'
      }}>
        <Canvas>
          <PerspectiveCamera makeDefault position={[0, 2, 5]} />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          
          {/* Showroom floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
            <planeGeometry args={[20, 20]} />
            <meshStandardMaterial 
              color="#1a1a2e" 
              roughness={0.8}
              metalness={0.2}
            />
          </mesh>
          
          {/* Product displays */}
          {products.map((product, index) => {
            const x = (index % 5 - 2) * 3;
            const z = Math.floor(index / 5) * 3;
            
            return (
              <group 
                key={product.id} 
                position={[x, 0, z - 5]}
              >
                {/* Product pedestal */}
                <mesh position={[0, -0.5, 0]}>
                  <cylinderGeometry args={[0.8, 1, 0.2, 32]} />
                  <meshStandardMaterial 
                    color="#00F3FF" 
                    roughness={0.3}
                    metalness={0.7}
                  />
                </mesh>
                
                {/* Product placeholder */}
                <mesh 
                  position={[0, 0.5, 0]}
                  onClick={() => handleProductClick(product)}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    (e.object as THREE.Mesh).scale.set(1.1, 1.1, 1.1);
                  }}
                  onPointerOut={(e) => {
                    (e.object as THREE.Mesh).scale.set(1, 1, 1);
                  }}
                >
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial 
                    color="#00F3FF" 
                    roughness={0.2}
                    metalness={0.8}
                    emissive="#00F3FF"
                    emissiveIntensity={0.2}
                  />
                </mesh>
                
                {/* Product label */}
                <mesh position={[0, 1.5, 0]}>
                  <planeGeometry args={[2, 0.5]} />
                  <meshBasicMaterial transparent opacity={0.8} color="#000000" />
                </mesh>
              </group>
            );
          })}
          
          <OrbitControls 
            enableZoom={true}
            enablePan={true}
            enableRotate={true}
          />
        </Canvas>
        
        {/* Room info overlay */}
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          padding: '15px',
          borderRadius: '8px',
          maxWidth: '300px'
        }}>
          <h2 style={{ 
            margin: '0 0 10px 0',
            color: '#00F3FF'
          }}>
            {roomInfo?.roomName || 'Virtual Showroom'}
          </h2>
          <div style={{ 
            fontSize: '14px',
            marginBottom: '10px'
          }}>
            Participants: {participants.length}
          </div>
          <div style={{ 
            fontSize: '14px',
            color: '#00F3FF'
          }}>
            Hosted by: {roomInfo?.hostId === userId ? 'You' : 'Someone else'}
          </div>
        </div>
        
        {/* Participant cursors */}
        {cursors.map((cursor) => (
          cursor.userId !== userId && (
            <div
              key={cursor.userId}
              style={{
                position: 'absolute',
                left: `${cursor.x}px`,
                top: `${cursor.y}px`,
                pointerEvents: 'none',
                zIndex: 1000
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: 'rgba(0, 243, 255, 0.9)',
                color: '#000',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 'bold',
                whiteSpace: 'nowrap'
              }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  backgroundColor: '#000',
                  borderRadius: '50%',
                  marginRight: '4px'
                }} />
                {cursor.username}
              </div>
            </div>
          )
        ))}
        
        {/* Leave button */}
        <button
          onClick={handleLeaveRoom}
          style={{
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            padding: '12px 24px',
            backgroundColor: '#dc3545',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Leave Showroom
        </button>
      </div>
      
      {/* Sidebar */}
      <div style={{
        width: '350px',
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
        
        {/* Product details panel */}
        {selectedProduct && (
          <div style={{
            padding: '20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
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
              {selectedProduct.description}
            </p>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <span style={{ 
                fontSize: '24px',
                fontWeight: 'bold',
                color: '#00F3FF'
              }}>
                ${selectedProduct.price.toFixed(2)} {selectedProduct.currency}
              </span>
              <button
                onClick={() => handleAddToCart(selectedProduct)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Add to Cart
              </button>
            </div>
            <div style={{ 
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap'
            }}>
              {selectedProduct.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    padding: '4px 10px',
                    backgroundColor: 'rgba(0, 243, 255, 0.2)',
                    color: '#00F3FF',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
        
        {/* Chat panel */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            padding: '20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h3 style={{ 
              margin: '0 0 15px 0',
              color: '#00F3FF'
            }}>
              Chat
            </h3>
          </div>
          
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '15px'
          }}>
            {chatMessages.length === 0 ? (
              <div style={{ 
                textAlign: 'center',
                color: '#666',
                fontStyle: 'italic',
                marginTop: '20px'
              }}>
                No messages yet. Start the conversation!
              </div>
            ) : (
              chatMessages.map((message) => (
                <div
                  key={message.id}
                  style={{
                    marginBottom: '15px',
                    padding: '10px',
                    backgroundColor: message.userId === userId 
                      ? 'rgba(0, 243, 255, 0.1)' 
                      : 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '8px'
                  }}
                >
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '5px'
                  }}>
                    <span style={{ 
                      fontWeight: 'bold',
                      color: message.userId === userId ? '#00F3FF' : '#ffffff'
                    }}>
                      {message.username}
                    </span>
                    <span style={{ 
                      fontSize: '12px',
                      color: '#999'
                    }}>
                      {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div style={{ 
                    color: '#cccccc'
                  }}>
                    {message.message}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <div style={{
            padding: '15px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div style={{ 
              display: 'flex',
              gap: '10px'
            }}>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '4px',
                  color: '#ffffff',
                  outline: 'none'
                }}
              />
              <button
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                style={{
                  padding: '10px 15px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: newMessage.trim() ? 'pointer' : 'not-allowed',
                  fontWeight: 'bold'
                }}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VirtualShowroom;