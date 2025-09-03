import React, { useState } from 'react';
import QuantumOptimization from './QuantumOptimization';
import QuantumCryptography from './QuantumCryptography';
import quantumComputingService, { 
  QuantumOptimizationResult 
} from './QuantumComputingService';
import quantumCryptographyService, { 
  QuantumKeyPair, 
  QuantumSignature 
} from './QuantumCryptographyService';

// Quantum dashboard props
interface QuantumDashboardProps {
  className?: string;
  style?: React.CSSProperties;
}

// Quantum dashboard component
const QuantumDashboard: React.FC<QuantumDashboardProps> = ({ 
  className,
  style
}) => {
  const [activeTab, setActiveTab] = useState<'optimization' | 'cryptography' | 'monitoring'>('optimization');
  const [quantumStatus, setQuantumStatus] = useState<{
    available: boolean;
    queueLength: number;
    estimatedWaitTime: number;
    hardware: string;
  } | null>(null);
  
  // Initialize quantum services
  React.useEffect(() => {
    const initializeQuantumServices = async () => {
      try {
        // Initialize quantum computing service
        await quantumComputingService.initialize(false); // Use simulation mode
        
        // Initialize quantum cryptography service
        await quantumCryptographyService.initialize();
        
        // Get quantum computer status
        const status = await quantumComputingService.getQuantumComputerStatus();
        setQuantumStatus(status);
        
        console.log('QuantumDashboard: Services initialized');
      } catch (err) {
        console.error('Failed to initialize quantum services:', err);
      }
    };
    
    initializeQuantumServices();
    
    // Clean up
    return () => {
      quantumComputingService.destroy();
      quantumCryptographyService.destroy();
    };
  }, []);
  
  // Handle optimization complete
  const handleOptimizationComplete = (result: QuantumOptimizationResult) => {
    console.log('QuantumDashboard: Optimization completed', result);
    // In a real implementation, this might update a dashboard or notify other components
  };
  
  // Handle key generated
  const handleKeyGenerated = (keyPair: QuantumKeyPair) => {
    console.log('QuantumDashboard: Key pair generated', keyPair);
    // In a real implementation, this might update a key management system
  };
  
  // Handle signature created
  const handleSignatureCreated = (signature: QuantumSignature) => {
    console.log('QuantumDashboard: Signature created', signature);
    // In a real implementation, this might update a signature verification system
  };
  
  return (
    <div 
      className={className}
      style={{
        ...style,
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        backgroundColor: '#050512',
        color: '#ffffff'
      }}
    >
      {/* Header */}
      <div style={{
        padding: '20px',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        borderBottom: '1px solid rgba(0, 243, 255, 0.3)'
      }}>
        <div style={{ 
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h1 style={{ 
            color: '#00F3FF',
            margin: '0',
            fontSize: '32px',
            fontWeight: 'bold'
          }}>
            Quantum Computing Center
          </h1>
          
          {quantumStatus && (
            <div style={{
              padding: '10px 20px',
              backgroundColor: quantumStatus.available 
                ? 'rgba(40, 167, 69, 0.2)' 
                : 'rgba(255, 193, 7, 0.2)',
              color: quantumStatus.available ? '#28a745' : '#ffc107',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <div style={{
                width: '12px',
                height: '12px',
                backgroundColor: quantumStatus.available ? '#28a745' : '#ffc107',
                borderRadius: '50%'
              }} />
              {quantumStatus.available ? 'Quantum Ready' : 'Simulation Mode'}
            </div>
          )}
        </div>
        
        {/* Navigation tabs */}
        <div style={{
          display: 'flex',
          gap: '5px'
        }}>
          <button
            onClick={() => setActiveTab('optimization')}
            style={{
              padding: '12px 24px',
              backgroundColor: activeTab === 'optimization' 
                ? 'rgba(0, 243, 255, 0.3)' 
                : 'rgba(255, 255, 255, 0.1)',
              color: activeTab === 'optimization' ? '#00F3FF' : '#cccccc',
              border: 'none',
              borderRadius: '6px 6px 0 0',
              cursor: 'pointer',
              fontWeight: activeTab === 'optimization' ? 'bold' : 'normal',
              fontSize: '16px'
            }}
          >
            🔍 Optimization
          </button>
          
          <button
            onClick={() => setActiveTab('cryptography')}
            style={{
              padding: '12px 24px',
              backgroundColor: activeTab === 'cryptography' 
                ? 'rgba(0, 243, 255, 0.3)' 
                : 'rgba(255, 255, 255, 0.1)',
              color: activeTab === 'cryptography' ? '#00F3FF' : '#cccccc',
              border: 'none',
              borderRadius: '6px 6px 0 0',
              cursor: 'pointer',
              fontWeight: activeTab === 'cryptography' ? 'bold' : 'normal',
              fontSize: '16px'
            }}
          >
            🔐 Cryptography
          </button>
          
          <button
            onClick={() => setActiveTab('monitoring')}
            style={{
              padding: '12px 24px',
              backgroundColor: activeTab === 'monitoring' 
                ? 'rgba(0, 243, 255, 0.3)' 
                : 'rgba(255, 255, 255, 0.1)',
              color: activeTab === 'monitoring' ? '#00F3FF' : '#cccccc',
              border: 'none',
              borderRadius: '6px 6px 0 0',
              cursor: 'pointer',
              fontWeight: activeTab === 'monitoring' ? 'bold' : 'normal',
              fontSize: '16px'
            }}
          >
            📊 Monitoring
          </button>
        </div>
      </div>
      
      {/* Main content */}
      <div style={{
        flex: 1,
        padding: '30px',
        overflowY: 'auto'
      }}>
        {activeTab === 'optimization' && (
          <QuantumOptimization 
            onOptimizationComplete={handleOptimizationComplete}
            style={{
              maxWidth: '1200px',
              margin: '0 auto'
            }}
          />
        )}
        
        {activeTab === 'cryptography' && (
          <QuantumCryptography 
            onKeyGenerated={handleKeyGenerated}
            onSignatureCreated={handleSignatureCreated}
            style={{
              maxWidth: '1200px',
              margin: '0 auto'
            }}
          />
        )}
        
        {activeTab === 'monitoring' && (
          <div style={{
            maxWidth: '1200px',
            margin: '0 auto'
          }}>
            <h2 style={{ 
              color: '#00F3FF',
              marginBottom: '30px'
            }}>
              Quantum System Monitoring
            </h2>
            
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '25px',
              marginBottom: '30px'
            }}>
              {/* System Status */}
              <div style={{
                padding: '25px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}>
                <h3 style={{ 
                  color: '#00F3FF',
                  margin: '0 0 20px 0'
                }}>
                  System Status
                </h3>
                
                <div style={{ 
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '15px'
                }}>
                  <div>
                    <div style={{ 
                      color: '#999',
                      marginBottom: '5px',
                      fontSize: '14px'
                    }}>
                      Quantum Processor
                    </div>
                    <div style={{ 
                      fontWeight: 'bold',
                      fontSize: '18px',
                      color: '#00F3FF'
                    }}>
                      {quantumStatus?.available ? 'Online' : 'Offline'}
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ 
                      color: '#999',
                      marginBottom: '5px',
                      fontSize: '14px'
                    }}>
                      Qubits
                    </div>
                    <div style={{ 
                      fontWeight: 'bold',
                      fontSize: '18px',
                      color: '#00F3FF'
                    }}>
                      {quantumStatus?.available ? '128' : 'N/A'}
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ 
                      color: '#999',
                      marginBottom: '5px',
                      fontSize: '14px'
                    }}>
                      Queue Length
                    </div>
                    <div style={{ 
                      fontWeight: 'bold',
                      fontSize: '18px',
                      color: '#00F3FF'
                    }}>
                      {quantumStatus?.queueLength || 0}
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ 
                      color: '#999',
                      marginBottom: '5px',
                      fontSize: '14px'
                    }}>
                      Wait Time
                    </div>
                    <div style={{ 
                      fontWeight: 'bold',
                      fontSize: '18px',
                      color: '#00F3FF'
                    }}>
                      {quantumStatus?.estimatedWaitTime || 0}s
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Resource Usage */}
              <div style={{
                padding: '25px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}>
                <h3 style={{ 
                  color: '#00F3FF',
                  margin: '0 0 20px 0'
                }}>
                  Resource Usage
                </h3>
                
                <div style={{ 
                  display: 'grid',
                  gridTemplateColumns: '1fr',
                  gap: '20px'
                }}>
                  <div>
                    <div style={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '5px'
                    }}>
                      <span>Quantum Processing</span>
                      <span>45%</span>
                    </div>
                    <div style={{
                      height: '8px',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: '45%',
                        height: '100%',
                        backgroundColor: '#00F3FF'
                      }} />
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '5px'
                    }}>
                      <span>Classical Processing</span>
                      <span>68%</span>
                    </div>
                    <div style={{
                      height: '8px',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: '68%',
                        height: '100%',
                        backgroundColor: '#00F3FF'
                      }} />
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '5px'
                    }}>
                      <span>Memory Usage</span>
                      <span>32%</span>
                    </div>
                    <div style={{
                      height: '8px',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: '32%',
                        height: '100%',
                        backgroundColor: '#00F3FF'
                      }} />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Recent Jobs */}
              <div style={{
                padding: '25px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}>
                <h3 style={{ 
                  color: '#00F3FF',
                  margin: '0 0 20px 0'
                }}>
                  Recent Jobs
                </h3>
                
                <div style={{ 
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '15px'
                }}>
                  <div style={{
                    padding: '15px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '8px'
                  }}>
                    <div style={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px'
                    }}>
                      <div style={{ 
                        fontWeight: 'bold'
                      }}>
                        Portfolio Optimization
                      </div>
                      <div style={{ 
                        fontSize: '12px',
                        color: '#28a745'
                      }}>
                        Completed
                      </div>
                    </div>
                    <div style={{ 
                      fontSize: '14px',
                      color: '#999',
                      marginBottom: '5px'
                    }}>
                      2.3 seconds execution time
                    </div>
                    <div style={{ 
                      fontSize: '12px',
                      color: '#00F3FF'
                    }}>
                      15 minutes ago
                    </div>
                  </div>
                  
                  <div style={{
                    padding: '15px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '8px'
                  }}>
                    <div style={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px'
                    }}>
                      <div style={{ 
                        fontWeight: 'bold'
                      }}>
                        Key Generation
                      </div>
                      <div style={{ 
                        fontSize: '12px',
                        color: '#28a745'
                      }}>
                        Completed
                      </div>
                    </div>
                    <div style={{ 
                      fontSize: '14px',
                      color: '#999',
                      marginBottom: '5px'
                    }}>
                      Dilithium algorithm
                    </div>
                    <div style={{ 
                      fontSize: '12px',
                      color: '#00F3FF'
                    }}>
                      32 minutes ago
                    </div>
                  </div>
                  
                  <div style={{
                    padding: '15px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: '8px'
                  }}>
                    <div style={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px'
                    }}>
                      <div style={{ 
                        fontWeight: 'bold'
                      }}>
                        Route Planning
                      </div>
                      <div style={{ 
                        fontSize: '12px',
                        color: '#ffc107'
                      }}>
                        Running
                      </div>
                    </div>
                    <div style={{ 
                      fontSize: '14px',
                      color: '#999',
                      marginBottom: '5px'
                    }}>
                      42% complete
                    </div>
                    <div style={{ 
                      fontSize: '12px',
                      color: '#00F3FF'
                    }}>
                      Just now
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Quantum Advantages */}
            <div style={{
              padding: '25px',
              backgroundColor: 'rgba(0, 243, 255, 0.1)',
              borderRadius: '12px',
              border: '1px solid rgba(0, 243, 255, 0.3)'
            }}>
              <h3 style={{ 
                color: '#00F3FF',
                margin: '0 0 20px 0'
              }}>
                Quantum Advantages
              </h3>
              
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px'
              }}>
                <div style={{
                  padding: '20px',
                  backgroundColor: 'rgba(0, 0, 0, 0.2)',
                  borderRadius: '8px'
                }}>
                  <div style={{ 
                    fontSize: '24px',
                    marginBottom: '15px'
                  }}>
                    🚀
                  </div>
                  <h4 style={{ 
                    color: '#00F3FF',
                    margin: '0 0 10px 0'
                  }}>
                    Exponential Speedup
                  </h4>
                  <p style={{ 
                    margin: '0',
                    lineHeight: '1.6',
                    color: '#cccccc'
                  }}>
                    Quantum algorithms can solve certain problems exponentially faster than classical computers.
                  </p>
                </div>
                
                <div style={{
                  padding: '20px',
                  backgroundColor: 'rgba(0, 0, 0, 0.2)',
                  borderRadius: '8px'
                }}>
                  <div style={{ 
                    fontSize: '24px',
                    marginBottom: '15px'
                  }}>
                    🔒
                  </div>
                  <h4 style={{ 
                    color: '#00F3FF',
                    margin: '0 0 10px 0'
                  }}>
                    Unbreakable Security
                  </h4>
                  <p style={{ 
                    margin: '0',
                    lineHeight: '1.6',
                    color: '#cccccc'
                  }}>
                    Quantum cryptography provides security guarantees based on the laws of physics, not computational difficulty.
                  </p>
                </div>
                
                <div style={{
                  padding: '20px',
                  backgroundColor: 'rgba(0, 0, 0, 0.2)',
                  borderRadius: '8px'
                }}>
                  <div style={{ 
                    fontSize: '24px',
                    marginBottom: '15px'
                  }}>
                    🧠
                  </div>
                  <h4 style={{ 
                    color: '#00F3FF',
                    margin: '0 0 10px 0'
                  }}>
                    Machine Learning
                  </h4>
                  <p style={{ 
                    margin: '0',
                    lineHeight: '1.6',
                    color: '#cccccc'
                  }}>
                    Quantum machine learning can process vast amounts of data and identify patterns invisible to classical algorithms.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Footer */}
      <div style={{
        padding: '20px',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        borderTop: '1px solid rgba(0, 243, 255, 0.3)',
        textAlign: 'center',
        fontSize: '12px',
        color: '#999'
      }}>
        Quantum Computing Center • Powered by Advanced Quantum Algorithms • © 2025 Holographic E-Commerce
      </div>
    </div>
  );
};

export default QuantumDashboard;