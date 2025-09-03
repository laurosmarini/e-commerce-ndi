import React, { useState, useEffect } from 'react';
import networkStatusService, { NetworkStatus, SyncStatus, NetworkEvent } from './NetworkStatusService';
import offlineStorageService from './OfflineStorageService';

// Offline manager props
interface OfflineManagerProps {
  userId?: string;
  onOnline?: () => void;
  onOffline?: () => void;
}

// Offline manager component
const OfflineManager: React.FC<OfflineManagerProps> = ({ 
  userId,
  onOnline,
  onOffline
}) => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>(networkStatusService.getStatus());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(networkStatusService.getSyncStatus());
  const [databaseSize, setDatabaseSize] = useState<number>(0);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  
  // Initialize
  useEffect(() => {
    // Set user ID for syncing
    if (userId) {
      networkStatusService.setUserId(userId);
    }
    
    // Subscribe to network events
    const handleNetworkEvent = (event: NetworkEvent) => {
      switch (event.type) {
        case 'status-change':
          setNetworkStatus(event.status || 'offline');
          
          // Notify parent components
          if (event.status === 'online' && onOnline) {
            onOnline();
          } else if (event.status === 'offline' && onOffline) {
            onOffline();
          }
          
          // Show notification for status changes
          if (event.status === 'online') {
            showTemporaryNotification('You are now online');
          } else if (event.status === 'offline') {
            showTemporaryNotification('You are now offline. Working offline mode.');
          }
          break;
          
        case 'sync-start':
          setSyncStatus('syncing');
          showTemporaryNotification('Syncing data with server...');
          break;
          
        case 'sync-complete':
          setSyncStatus('completed');
          showTemporaryNotification('Data synced successfully');
          break;
          
        case 'sync-error':
          setSyncStatus('failed');
          showTemporaryNotification('Failed to sync data');
          break;
      }
    };
    
    networkStatusService.subscribe(handleNetworkEvent);
    
    // Load database size
    loadDatabaseSize();
    
    // Clean up
    return () => {
      networkStatusService.unsubscribe(handleNetworkEvent);
    };
  }, [userId, onOnline, onOffline]);
  
  // Show temporary notification
  const showTemporaryNotification = (message: string) => {
    setNotificationMessage(message);
    setShowNotification(true);
    
    // Hide notification after 3 seconds
    setTimeout(() => {
      setShowNotification(false);
    }, 3000);
  };
  
  // Load database size
  const loadDatabaseSize = async () => {
    try {
      const size = await offlineStorageService.getDatabaseSize();
      setDatabaseSize(size);
    } catch (error) {
      console.error('Failed to load database size:', error);
    }
  };
  
  // Handle retry connection
  const handleRetryConnection = () => {
    // In a real implementation, this might:
    // 1. Force a network connectivity check
    // 2. Attempt to reconnect to services
    // 3. Trigger a manual sync
    
    console.log('Retrying connection...');
    networkStatusService.forceSync();
  };
  
  // Handle clear cache
  const handleClearCache = async () => {
    try {
      // In a real implementation, this would:
      // 1. Clear IndexedDB cache
      // 2. Clear service worker cache
      // 3. Reset offline storage
      
      console.log('Clearing cache...');
      await offlineStorageService.clearOldCache();
      await loadDatabaseSize();
      showTemporaryNotification('Cache cleared successfully');
    } catch (error) {
      console.error('Failed to clear cache:', error);
      showTemporaryNotification('Failed to clear cache');
    }
  };
  
  // Get status color
  const getStatusColor = (): string => {
    switch (networkStatus) {
      case 'online': return '#28a745'; // Green
      case 'offline': return '#dc3545'; // Red
      case 'connecting': return '#ffc107'; // Yellow
      case 'reconnecting': return '#fd7e14'; // Orange
      default: return '#6c757d'; // Gray
    }
  };
  
  // Get status text
  const getStatusText = (): string => {
    switch (networkStatus) {
      case 'online': return 'Online';
      case 'offline': return 'Offline';
      case 'connecting': return 'Connecting';
      case 'reconnecting': return 'Reconnecting';
      default: return 'Unknown';
    }
  };
  
  // Get sync status text
  const getSyncStatusText = (): string => {
    switch (syncStatus) {
      case 'idle': return 'Idle';
      case 'syncing': return 'Syncing...';
      case 'completed': return 'Synced';
      case 'failed': return 'Sync Failed';
      default: return 'Unknown';
    }
  };
  
  // Format bytes
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };
  
  return (
    <>
      {/* Status indicator */}
      <div style={{
        position: 'fixed',
        top: '10px',
        right: '10px',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          padding: '5px 10px',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          borderRadius: '15px',
          color: 'white',
          fontSize: '12px'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: getStatusColor(),
            boxShadow: `0 0 5px ${getStatusColor()}`
          }} />
          <span>{getStatusText()}</span>
        </div>
        
        {syncStatus !== 'idle' && (
          <div style={{
            padding: '5px 10px',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            borderRadius: '15px',
            color: 'white',
            fontSize: '12px'
          }}>
            {getSyncStatusText()}
          </div>
        )}
      </div>
      
      {/* Offline notification */}
      {showNotification && (
        <div style={{
          position: 'fixed',
          top: '60px',
          right: '10px',
          zIndex: 10000,
          padding: '10px 15px',
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          color: 'white',
          borderRadius: '5px',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
          fontSize: '14px',
          animation: 'fadeIn 0.3s ease-out'
        }}>
          {notificationMessage}
        </div>
      )}
      
      {/* Offline overlay */}
      {networkStatus === 'offline' && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: '#050512',
            color: 'white',
            padding: '30px',
            borderRadius: '10px',
            textAlign: 'center',
            maxWidth: '500px',
            width: '90%'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              backgroundColor: '#dc3545',
              borderRadius: '50%',
              margin: '0 auto 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '40px',
              fontWeight: 'bold',
              color: 'white'
            }}>
              ⚠️
            </div>
            
            <h2 style={{ 
              color: '#dc3545',
              marginBottom: '15px'
            }}>
              You're Offline
            </h2>
            
            <p style={{ 
              marginBottom: '25px',
              lineHeight: '1.6',
              color: '#cccccc'
            }}>
              You've lost your internet connection. You can still browse previously viewed products and access your cart.
            </p>
            
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              marginBottom: '25px'
            }}>
              <button
                onClick={handleRetryConnection}
                style={{
                  padding: '12px 20px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '16px'
                }}
              >
                Retry Connection
              </button>
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '5px'
              }}>
                <span>Offline Storage:</span>
                <span>{formatBytes(databaseSize)}</span>
              </div>
              
              <button
                onClick={handleClearCache}
                style={{
                  padding: '10px',
                  backgroundColor: 'transparent',
                  color: '#00F3FF',
                  border: '1px solid #00F3FF',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Clear Cache
              </button>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '15px',
              textAlign: 'center'
            }}>
              <div style={{
                padding: '15px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '8px'
              }}>
                <div style={{ 
                  fontSize: '24px',
                  marginBottom: '10px'
                }}>
                  🛒
                </div>
                <div style={{ 
                  fontWeight: 'bold',
                  marginBottom: '5px'
                }}>
                  Cart Access
                </div>
                <div style={{ 
                  fontSize: '12px',
                  color: '#aaaaaa'
                }}>
                  View and edit your cart
                </div>
              </div>
              
              <div style={{
                padding: '15px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '8px'
              }}>
                <div style={{ 
                  fontSize: '24px',
                  marginBottom: '10px'
                }}>
                  👁️
                </div>
                <div style={{ 
                  fontWeight: 'bold',
                  marginBottom: '5px'
                }}>
                  Product Views
                </div>
                <div style={{ 
                  fontSize: '12px',
                  color: '#aaaaaa'
                }}>
                  Browse cached products
                </div>
              </div>
              
              <div style={{
                padding: '15px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '8px'
              }}>
                <div style={{ 
                  fontSize: '24px',
                  marginBottom: '10px'
                }}>
                  🔍
                </div>
                <div style={{ 
                  fontWeight: 'bold',
                  marginBottom: '5px'
                }}>
                  Search
                </div>
                <div style={{ 
                  fontSize: '12px',
                  color: '#aaaaaa'
                }}>
                  Search cached items
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Global styles for animations */}
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
    </>
  );
};

export default OfflineManager;