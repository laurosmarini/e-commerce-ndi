import React, { useState, useEffect } from 'react';
import realTimeCollaborationService, { 
  RoomInfo, 
  UserPresence 
} from './RealTimeCollaborationService';
import productManagementService, { Product } from '../ecommerce/ProductManagementService';
import VirtualShowroom from './VirtualShowroom';
import CoBrowsing from './CoBrowsing';

// Social shopping hub props
interface SocialShoppingHubProps {
  userId: string;
  username: string;
  onProductSelect?: (product: Product) => void;
}

// Social shopping hub component
const SocialShoppingHub: React.FC<SocialShoppingHubProps> = ({ 
  userId, 
  username,
  onProductSelect
}) => {
  const [activeView, setActiveView] = useState<'hub' | 'showroom' | 'cobrowse'>('hub');
  const [rooms, setRooms] = useState<RoomInfo[]>([]);
  const [participants, setParticipants] = useState<UserPresence[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<RoomInfo | null>(null);
  const [newRoomName, setNewRoomName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Initialize social shopping hub
  useEffect(() => {
    const initializeHub = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Connect to collaboration service
        realTimeCollaborationService.connect(userId, username);
        
        // Load rooms
        await loadRooms();
        
        // Load participants
        await loadParticipants();
        
        // Load products
        const allProducts = productManagementService.getProducts();
        setProducts(allProducts);
        
        setIsLoading(false);
        
        // Subscribe to collaboration events
        realTimeCollaborationService.subscribe('room-created', handleRoomCreated);
        realTimeCollaborationService.subscribe('room-closed', handleRoomClosed);
        realTimeCollaborationService.subscribe('user-joined', handleUserJoined);
        realTimeCollaborationService.subscribe('user-left', handleUserLeft);
        
      } catch (err) {
        console.error('Failed to initialize social shopping hub:', err);
        setError('Failed to initialize social shopping hub. Please try again.');
        setIsLoading(false);
      }
    };
    
    initializeHub();
    
    // Clean up
    return () => {
      // Unsubscribe from collaboration events
      realTimeCollaborationService.unsubscribe('room-created', handleRoomCreated);
      realTimeCollaborationService.unsubscribe('room-closed', handleRoomClosed);
      realTimeCollaborationService.unsubscribe('user-joined', handleUserJoined);
      realTimeCollaborationService.unsubscribe('user-left', handleUserLeft);
      
      // Disconnect from collaboration service
      realTimeCollaborationService.disconnect();
    };
  }, [userId, username]);
  
  // Load rooms
  const loadRooms = async () => {
    try {
      // In a real implementation, this would fetch rooms from server
      // For now, we'll use mock data
      
      const mockRooms: RoomInfo[] = [
        {
          roomId: 'room1',
          roomName: 'Tech Gadgets Showroom',
          hostId: 'user1',
          participants: ['user1', 'user2', 'user3'],
          maxParticipants: 10,
          isPrivate: false,
          createdAt: Date.now() - 3600000 // 1 hour ago
        },
        {
          roomId: 'room2',
          roomName: 'Fashion Trends Hub',
          hostId: 'user4',
          participants: ['user4', 'user5'],
          maxParticipants: 8,
          isPrivate: false,
          createdAt: Date.now() - 7200000 // 2 hours ago
        },
        {
          roomId: 'room3',
          roomName: 'Home Decor Showcase',
          hostId: 'user6',
          participants: ['user6'],
          maxParticipants: 6,
          isPrivate: true,
          createdAt: Date.now() - 1800000 // 30 minutes ago
        }
      ];
      
      setRooms(mockRooms);
    } catch (err) {
      console.error('Failed to load rooms:', err);
    }
  };
  
  // Load participants
  const loadParticipants = async () => {
    try {
      // In a real implementation, this would fetch participants from server
      // For now, we'll use mock data
      
      const mockParticipants: UserPresence[] = [
        {
          userId: userId,
          username: username,
          status: 'online',
          lastSeen: Date.now()
        },
        {
          userId: 'user2',
          username: 'Alex Johnson',
          status: 'online',
          lastSeen: Date.now(),
          avatar: undefined
        },
        {
          userId: 'user3',
          username: 'Sam Wilson',
          status: 'away',
          lastSeen: Date.now() - 300000, // 5 minutes ago
          avatar: undefined
        },
        {
          userId: 'user4',
          username: 'Taylor Kim',
          status: 'online',
          lastSeen: Date.now(),
          avatar: undefined
        }
      ];
      
      setParticipants(mockParticipants);
    } catch (err) {
      console.error('Failed to load participants:', err);
    }
  };
  
  // Handle room created
  const handleRoomCreated = (event: any) => {
    console.log('SocialShoppingHub: Room created', event);
    loadRooms();
  };
  
  // Handle room closed
  const handleRoomClosed = (event: any) => {
    console.log('SocialShoppingHub: Room closed', event);
    loadRooms();
  };
  
  // Handle user joined
  const handleUserJoined = (event: any) => {
    console.log('SocialShoppingHub: User joined', event);
    loadParticipants();
  };
  
  // Handle user left
  const handleUserLeft = (event: any) => {
    console.log('SocialShoppingHub: User left', event);
    loadParticipants();
  };
  
  // Create new room
  const createNewRoom = async () => {
    if (!newRoomName.trim()) {
      alert('Please enter a room name');
      return;
    }
    
    try {
      // In a real implementation, this would create room on server
      console.log(`Creating room: ${newRoomName}`);
      
      // Mock room creation
      const newRoom: RoomInfo = {
        roomId: `room_${Date.now()}`,
        roomName: newRoomName,
        hostId: userId,
        participants: [userId],
        maxParticipants: 10,
        isPrivate: false,
        createdAt: Date.now()
      };
      
      setRooms([...rooms, newRoom]);
      setNewRoomName('');
      
      // Join the room
      joinRoom(newRoom);
    } catch (err) {
      console.error('Failed to create room:', err);
      alert('Failed to create room. Please try again.');
    }
  };
  
  // Join room
  const joinRoom = async (room: RoomInfo) => {
    try {
      console.log(`Joining room: ${room.roomName}`);
      
      // In a real implementation, this would join room on server
      await realTimeCollaborationService.joinRoom(room.roomId);
      
      setSelectedRoom(room);
      setActiveView('showroom');
    } catch (err) {
      console.error('Failed to join room:', err);
      alert('Failed to join room. Please try again.');
    }
  };
  
  // Join co-browsing
  const joinCoBrowsing = async () => {
    try {
      console.log('Joining co-browsing session');
      
      // In a real implementation, this would create/join co-browsing session
      // For now, we'll just switch to co-browsing view
      setActiveView('cobrowse');
    } catch (err) {
      console.error('Failed to join co-browsing:', err);
      alert('Failed to join co-browsing. Please try again.');
    }
  };
  
  // Leave room
  const leaveRoom = () => {
    setActiveView('hub');
    setSelectedRoom(null);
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
          <div>Loading social shopping hub...</div>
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
  
  // Render virtual showroom
  if (activeView === 'showroom' && selectedRoom) {
    return (
      <VirtualShowroom
        roomId={selectedRoom.roomId}
        userId={userId}
        username={username}
        onLeave={leaveRoom}
        onProductSelect={onProductSelect}
      />
    );
  }
  
  // Render co-browsing
  if (activeView === 'cobrowse') {
    return (
      <CoBrowsing
        roomId="cobrowse-session"
        userId={userId}
        username={username}
        onProductSelect={onProductSelect}
        onPageNavigate={(url) => console.log('Navigating to:', url)}
      />
    );
  }
  
  // Render social shopping hub
  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      backgroundColor: '#050512',
      color: '#ffffff'
    }}>
      {/* Main content */}
      <div style={{
        flex: 1,
        padding: '30px',
        overflowY: 'auto'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          <header style={{
            marginBottom: '40px',
            textAlign: 'center'
          }}>
            <h1 style={{ 
              color: '#00F3FF',
              fontSize: '48px',
              margin: '0 0 20px 0',
              fontWeight: 'bold'
            }}>
              Social Shopping Hub
            </h1>
            <p style={{ 
              fontSize: '20px',
              color: '#cccccc',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Shop together with friends in immersive virtual environments
            </p>
          </header>
          
          {/* Quick actions */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '30px',
            marginBottom: '50px'
          }}>
            <div
              onClick={() => setActiveView('showroom')}
              style={{
                padding: '30px',
                backgroundColor: 'rgba(0, 243, 255, 0.1)',
                border: '2px solid rgba(0, 243, 255, 0.3)',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textAlign: 'center'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 243, 255, 0.2)';
                e.currentTarget.style.transform = 'translateY(-5px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 243, 255, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{ 
                fontSize: '48px',
                marginBottom: '20px'
              }}>
                🏛️
              </div>
              <h2 style={{ 
                color: '#00F3FF',
                margin: '0 0 15px 0'
              }}>
                Virtual Showroom
              </h2>
              <p style={{ 
                color: '#cccccc',
                lineHeight: '1.6',
                marginBottom: '20px'
              }}>
                Enter immersive 3D showrooms to explore products with friends
              </p>
              <button
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '16px'
                }}
              >
                Enter Showroom
              </button>
            </div>
            
            <div
              onClick={joinCoBrowsing}
              style={{
                padding: '30px',
                backgroundColor: 'rgba(0, 243, 255, 0.1)',
                border: '2px solid rgba(0, 243, 255, 0.3)',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textAlign: 'center'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 243, 255, 0.2)';
                e.currentTarget.style.transform = 'translateY(-5px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 243, 255, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{ 
                fontSize: '48px',
                marginBottom: '20px'
              }}>
                🌐
              </div>
              <h2 style={{ 
                color: '#00F3FF',
                margin: '0 0 15px 0'
              }}>
                Co-Browsing
              </h2>
              <p style={{ 
                color: '#cccccc',
                lineHeight: '1.6',
                marginBottom: '20px'
              }}>
                Browse the store together with synchronized navigation
              </p>
              <button
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '16px'
                }}
              >
                Start Co-Browsing
              </button>
            </div>
            
            <div
              style={{
                padding: '30px',
                backgroundColor: 'rgba(0, 243, 255, 0.1)',
                border: '2px solid rgba(0, 243, 255, 0.3)',
                borderRadius: '12px',
                textAlign: 'center'
              }}
            >
              <div style={{ 
                fontSize: '48px',
                marginBottom: '20px'
              }}>
                👥
              </div>
              <h2 style={{ 
                color: '#00F3FF',
                margin: '0 0 15px 0'
              }}>
                Invite Friends
              </h2>
              <p style={{ 
                color: '#cccccc',
                lineHeight: '1.6',
                marginBottom: '20px'
              }}>
                Share this link to invite friends to shop with you:
              </p>
              <div style={{
                padding: '12px',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                borderRadius: '6px',
                fontSize: '14px',
                fontFamily: 'monospace',
                wordBreak: 'break-all',
                marginBottom: '15px'
              }}>
                https://shop.example.com/invite/{userId}
              </div>
              <button
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '16px'
                }}
              >
                Copy Link
              </button>
            </div>
          </div>
          
          {/* Active rooms */}
          <div style={{
            marginBottom: '50px'
          }}>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '25px'
            }}>
              <h2 style={{ 
                color: '#00F3FF',
                margin: '0'
              }}>
                Active Showrooms
              </h2>
              <div style={{ 
                display: 'flex',
                gap: '15px'
              }}>
                <input
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="New showroom name"
                  style={{
                    padding: '10px 15px',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '6px',
                    color: '#ffffff',
                    outline: 'none'
                  }}
                />
                <button
                  onClick={createNewRoom}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#00F3FF',
                    color: '#000',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  Create Showroom
                </button>
              </div>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
              gap: '25px'
            }}>
              {rooms.map((room) => (
                <div
                  key={room.roomId}
                  style={{
                    padding: '25px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                  }}
                >
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '20px'
                  }}>
                    <h3 style={{ 
                      color: '#00F3FF',
                      margin: '0',
                      fontSize: '20px'
                    }}>
                      {room.roomName}
                    </h3>
                    {room.isPrivate && (
                      <span style={{
                        padding: '4px 8px',
                        backgroundColor: 'rgba(255, 193, 7, 0.2)',
                        color: '#ffc107',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}>
                        Private
                      </span>
                    )}
                  </div>
                  
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '20px'
                  }}>
                    <div style={{ 
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <div style={{
                        width: '30px',
                        height: '30px',
                        backgroundColor: '#00F3FF',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        color: '#000'
                      }}>
                        {participants.find(p => p.userId === room.hostId)?.username.charAt(0).toUpperCase() || '?'}
                      </div>
                      <div>
                        <div style={{ 
                          fontSize: '14px',
                          fontWeight: 'bold'
                        }}>
                          Hosted by
                        </div>
                        <div style={{ 
                          fontSize: '12px',
                          color: '#999'
                        }}>
                          {participants.find(p => p.userId === room.hostId)?.username || 'Unknown'}
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ 
                      textAlign: 'right'
                    }}>
                      <div style={{ 
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        {room.participants.length}/{room.maxParticipants}
                      </div>
                      <div style={{ 
                        fontSize: '12px',
                        color: '#999'
                      }}>
                        participants
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ 
                    display: 'flex',
                    gap: '10px',
                    marginBottom: '20px'
                  }}>
                    {room.participants.slice(0, 5).map((participantId) => {
                      const participant = participants.find(p => p.userId === participantId);
                      if (!participant) return null;
                      
                      return (
                        <div
                          key={participantId}
                          style={{
                            width: '30px',
                            height: '30px',
                            backgroundColor: '#00F3FF',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold',
                            color: '#000',
                            fontSize: '12px'
                          }}
                          title={participant.username}
                        >
                          {participant.username.charAt(0).toUpperCase()}
                        </div>
                      );
                    })}
                    {room.participants.length > 5 && (
                      <div
                        style={{
                          width: '30px',
                          height: '30px',
                          backgroundColor: 'rgba(255, 255, 255, 0.2)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '12px',
                          color: '#999'
                        }}
                      >
                        +{room.participants.length - 5}
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={() => joinRoom(room)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: '#00F3FF',
                      color: '#000',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '16px'
                    }}
                  >
                    Join Showroom
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          {/* Featured products */}
          <div>
            <h2 style={{ 
              color: '#00F3FF',
              margin: '0 0 25px 0'
            }}>
              Featured Products
            </h2>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: '25px'
            }}>
              {products.slice(0, 8).map((product) => (
                <div
                  key={product.id}
                  style={{
                    padding: '20px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 243, 255, 0.1)';
                    e.currentTarget.style.transform = 'translateY(-5px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                  onClick={() => {
                    if (onProductSelect) {
                      onProductSelect(product);
                    }
                  }}
                >
                  <div style={{
                    width: '100%',
                    height: '150px',
                    backgroundColor: '#00F3FF',
                    borderRadius: '8px',
                    marginBottom: '15px'
                  }} />
                  
                  <h3 style={{ 
                    margin: '0 0 10px 0',
                    fontSize: '16px',
                    fontWeight: 'bold'
                  }}>
                    {product.name}
                  </h3>
                  
                  <p style={{ 
                    margin: '0 0 15px 0',
                    fontSize: '14px',
                    color: '#cccccc',
                    lineHeight: '1.4',
                    height: '60px',
                    overflow: 'hidden'
                  }}>
                    {product.description.substring(0, 80)}...
                  </p>
                  
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ 
                      fontWeight: 'bold',
                      color: '#00F3FF',
                      fontSize: '18px'
                    }}>
                      ${product.price.toFixed(2)} {product.currency}
                    </span>
                    <button
                      style={{
                        padding: '8px 15px',
                        backgroundColor: 'rgba(0, 243, 255, 0.2)',
                        color: '#00F3FF',
                        border: '1px solid #00F3FF',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Sidebar */}
      <div style={{
        width: '300px',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderLeft: '1px solid rgba(0, 243, 255, 0.3)',
        padding: '25px',
        overflowY: 'auto'
      }}>
        <h2 style={{ 
          color: '#00F3FF',
          margin: '0 0 25px 0'
        }}>
          Online Friends
        </h2>
        
        <div style={{ 
          display: 'flex',
          flexDirection: 'column',
          gap: '15px'
        }}>
          {participants.filter(p => p.status === 'online').map((participant) => (
            <div
              key={participant.userId}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '15px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '8px'
              }}
            >
              <div style={{
                width: '40px',
                height: '40px',
                backgroundColor: '#00F3FF',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '15px',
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
                  fontSize: '16px',
                  marginBottom: '3px'
                }}>
                  {participant.username}
                </div>
                <div style={{ 
                  fontSize: '12px',
                  color: '#28a745'
                }}>
                  Online
                </div>
              </div>
              <button
                style={{
                  padding: '8px 12px',
                  backgroundColor: 'rgba(0, 243, 255, 0.2)',
                  color: '#00F3FF',
                  border: '1px solid #00F3FF',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                Invite
              </button>
            </div>
          ))}
        </div>
        
        {participants.filter(p => p.status === 'away').length > 0 && (
          <>
            <h3 style={{ 
              color: '#00F3FF',
              margin: '25px 0 15px 0',
              fontSize: '16px'
            }}>
              Away
            </h3>
            
            <div style={{ 
              display: 'flex',
              flexDirection: 'column',
              gap: '15px'
            }}>
              {participants.filter(p => p.status === 'away').map((participant) => (
                <div
                  key={participant.userId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '15px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '8px'
                  }}
                >
                  <div style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: '#ffc107',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '15px',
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
                      fontSize: '16px',
                      marginBottom: '3px'
                    }}>
                      {participant.username}
                    </div>
                    <div style={{ 
                      fontSize: '12px',
                      color: '#ffc107'
                    }}>
                      Away
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SocialShoppingHub;