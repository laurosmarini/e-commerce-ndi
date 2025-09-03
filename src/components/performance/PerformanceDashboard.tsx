import React, { useState, useEffect } from 'react';
import performanceMonitoringService, { PerformanceMetrics } from './PerformanceMonitoringService';
import adaptiveQualitySystem, { QualitySettings } from './AdaptiveQualitySystem';
import wasmOptimizationService, { WasmModuleInfo, OptimizationResult } from './WasmOptimizationService';
import performanceTestingSuite from './PerformanceTestingSuite';

// Performance dashboard props
interface PerformanceDashboardProps {
  onClose?: () => void;
}

// Performance dashboard component
const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({ onClose }) => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>(performanceMonitoringService.getMetrics());
  const [qualitySettings, setQualitySettings] = useState<QualitySettings>(adaptiveQualitySystem.getSettings());
  const [wasmModules, setWasmModules] = useState<WasmModuleInfo[]>(wasmOptimizationService.getAllModules());
  const [optimizationResults, setOptimizationResults] = useState<OptimizationResult[]>(wasmOptimizationService.getAllOptimizationResults());
  const [testResults, setTestResults] = useState<any[]>(performanceTestingSuite.getResults());
  const [activeTab, setActiveTab] = useState<'metrics' | 'quality' | 'wasm' | 'tests'>('metrics');
  
  // Update metrics periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(performanceMonitoringService.getMetrics());
      setQualitySettings(adaptiveQualitySystem.getSettings());
      setWasmModules(wasmOptimizationService.getAllModules());
      setOptimizationResults(wasmOptimizationService.getAllOptimizationResults());
      setTestResults(performanceTestingSuite.getResults());
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Handle quality level change
  const handleQualityLevelChange = (level: string) => {
    if (level === 'low' || level === 'medium' || level === 'high' || level === 'ultra') {
      adaptiveQualitySystem.applyQualityPreset(level);
    }
  };
  
  // Run performance tests
  const handleRunTests = async () => {
    try {
      const results = await performanceTestingSuite.runAllTests();
      setTestResults(results);
    } catch (error) {
      console.error('Error running performance tests:', error);
    }
  };
  
  // Get quality level color
  const getQualityLevelColor = (level: number): string => {
    switch (level) {
      case 1: return '#dc3545'; // Red
      case 2: return '#ffc107'; // Yellow
      case 3: return '#28a745'; // Green
      case 4: return '#007bff'; // Blue
      default: return '#6c757d'; // Gray
    }
  };
  
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      right: 0,
      width: '400px',
      height: '100vh',
      backgroundColor: '#fff',
      boxShadow: '-2px 0 10px rgba(0, 0, 0, 0.1)',
      zIndex: 10000,
      overflowY: 'auto'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '15px',
        borderBottom: '1px solid #eee',
        backgroundColor: '#f8f9fa'
      }}>
        <h2 style={{ 
          margin: 0,
          color: '#00F3FF'
        }}>
          Performance Dashboard
        </h2>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#999'
            }}
          >
            ×
          </button>
        )}
      </div>
      
      {/* Navigation tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid #eee'
      }}>
        <button
          onClick={() => setActiveTab('metrics')}
          style={{
            flex: 1,
            padding: '12px',
            backgroundColor: activeTab === 'metrics' ? '#00F3FF' : '#f8f9fa',
            border: 'none',
            cursor: 'pointer',
            fontWeight: activeTab === 'metrics' ? 'bold' : 'normal'
          }}
        >
          Metrics
        </button>
        <button
          onClick={() => setActiveTab('quality')}
          style={{
            flex: 1,
            padding: '12px',
            backgroundColor: activeTab === 'quality' ? '#00F3FF' : '#f8f9fa',
            border: 'none',
            cursor: 'pointer',
            fontWeight: activeTab === 'quality' ? 'bold' : 'normal'
          }}
        >
          Quality
        </button>
        <button
          onClick={() => setActiveTab('wasm')}
          style={{
            flex: 1,
            padding: '12px',
            backgroundColor: activeTab === 'wasm' ? '#00F3FF' : '#f8f9fa',
            border: 'none',
            cursor: 'pointer',
            fontWeight: activeTab === 'wasm' ? 'bold' : 'normal'
          }}
        >
          WASM
        </button>
        <button
          onClick={() => setActiveTab('tests')}
          style={{
            flex: 1,
            padding: '12px',
            backgroundColor: activeTab === 'tests' ? '#00F3FF' : '#f8f9fa',
            border: 'none',
            cursor: 'pointer',
            fontWeight: activeTab === 'tests' ? 'bold' : 'normal'
          }}
        >
          Tests
        </button>
      </div>
      
      {/* Metrics tab */}
      {activeTab === 'metrics' && (
        <div style={{ padding: '20px' }}>
          <h3>Performance Metrics</h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px',
            marginBottom: '20px'
          }}>
            <div style={{
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              textAlign: 'center'
            }}>
              <div style={{ 
                fontSize: '24px',
                fontWeight: 'bold',
                color: metrics.fps < 30 ? '#dc3545' : metrics.fps < 50 ? '#ffc107' : '#28a745'
              }}>
                {metrics.fps}
              </div>
              <div style={{ 
                fontSize: '14px',
                color: '#666'
              }}>
                FPS
              </div>
            </div>
            
            <div style={{
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              textAlign: 'center'
            }}>
              <div style={{ 
                fontSize: '24px',
                fontWeight: 'bold'
              }}>
                {metrics.frameTime.toFixed(1)}
              </div>
              <div style={{ 
                fontSize: '14px',
                color: '#666'
              }}>
                Frame Time (ms)
              </div>
            </div>
            
            <div style={{
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              textAlign: 'center'
            }}>
              <div style={{ 
                fontSize: '24px',
                fontWeight: 'bold'
              }}>
                {metrics.memoryUsage.toFixed(0)}
              </div>
              <div style={{ 
                fontSize: '14px',
                color: '#666'
              }}>
                Memory (MB)
              </div>
            </div>
            
            <div style={{
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              textAlign: 'center'
            }}>
              <div style={{ 
                fontSize: '24px',
                fontWeight: 'bold',
                color: getQualityLevelColor(metrics.qualityLevel)
              }}>
                {metrics.qualityLevel}
              </div>
              <div style={{ 
                fontSize: '14px',
                color: '#666'
              }}>
                Quality Level
              </div>
            </div>
          </div>
          
          <div style={{
            padding: '15px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px'
          }}>
            <h4>Render Performance</h4>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '10px'
            }}>
              <span>Render Time:</span>
              <span>{metrics.renderTime.toFixed(2)} ms</span>
            </div>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between'
            }}>
              <span>Load Time:</span>
              <span>{metrics.loadTime.toFixed(2)} ms</span>
            </div>
          </div>
        </div>
      )}
      
      {/* Quality tab */}
      {activeTab === 'quality' && (
        <div style={{ padding: '20px' }}>
          <h3>Quality Settings</h3>
          
          <div style={{
            marginBottom: '20px',
            padding: '15px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px'
          }}>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '15px'
            }}>
              <span>Current Quality Level:</span>
              <span style={{ 
                fontWeight: 'bold',
                color: getQualityLevelColor(qualitySettings.textureQuality)
              }}>
                {adaptiveQualitySystem.getQualityLevelName()}
              </span>
            </div>
            <div style={{ 
              fontSize: '14px',
              color: '#666',
              marginBottom: '15px'
            }}>
              {adaptiveQualitySystem.getQualityLevelDescription()}
            </div>
            
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px'
            }}>
              <select
                value={adaptiveQualitySystem.getQualityLevelName().toLowerCase()}
                onChange={(e) => handleQualityLevelChange(e.target.value)}
                style={{
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="ultra">Ultra</option>
              </select>
              
              <button
                onClick={() => adaptiveQualitySystem.applyQualityPreset(adaptiveQualitySystem.getQualityLevel())}
                style={{
                  padding: '8px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Apply
              </button>
            </div>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px'
          }}>
            <div style={{
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <h4>Texture</h4>
              <div>Quality: {qualitySettings.textureQuality}/3</div>
            </div>
            
            <div style={{
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <h4>Geometry</h4>
              <div>Quality: {qualitySettings.geometryQuality}/3</div>
            </div>
            
            <div style={{
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <h4>Shader</h4>
              <div>Quality: {qualitySettings.shaderQuality}/3</div>
            </div>
            
            <div style={{
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <h4>Effects</h4>
              <div>Quality: {qualitySettings.effectsQuality}/3</div>
            </div>
          </div>
          
          <div style={{
            marginTop: '20px',
            padding: '15px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px'
          }}>
            <h4>Display Settings</h4>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '10px'
            }}>
              <span>Resolution Scale:</span>
              <span>{(qualitySettings.resolutionScale * 100).toFixed(0)}%</span>
            </div>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between'
            }}>
              <span>Frame Rate Limit:</span>
              <span>{qualitySettings.frameRateLimit} FPS</span>
            </div>
          </div>
        </div>
      )}
      
      {/* WASM tab */}
      {activeTab === 'wasm' && (
        <div style={{ padding: '20px' }}>
          <h3>WASM Optimization</h3>
          
          <div style={{
            marginBottom: '20px',
            padding: '15px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px'
          }}>
            <h4>Optimization Statistics</h4>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '10px'
            }}>
              <span>Total Modules:</span>
              <span>{wasmModules.length}</span>
            </div>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '10px'
            }}>
              <span>Loaded Modules:</span>
              <span>{wasmModules.filter(m => m.status === 'ready').length}</span>
            </div>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between'
            }}>
              <span>Average Speedup:</span>
              <span>
                {optimizationResults.length > 0 
                  ? (optimizationResults.reduce((sum, r) => sum + r.speedup, 0) / optimizationResults.length).toFixed(2) + 'x'
                  : 'N/A'}
              </span>
            </div>
          </div>
          
          <h4>Loaded Modules</h4>
          <div style={{ 
            display: 'grid',
            gap: '10px'
          }}>
            {wasmModules.map(module => (
              <div
                key={module.name}
                style={{
                  padding: '15px',
                  backgroundColor: '#f8f9fa',
                  borderRadius: '8px',
                  borderLeft: `4px solid ${
                    module.status === 'ready' ? '#28a745' : 
                    module.status === 'loading' ? '#ffc107' : '#dc3545'
                  }`
                }}
              >
                <div style={{ 
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '8px'
                }}>
                  <span style={{ 
                    fontWeight: 'bold'
                  }}>
                    {module.name}
                  </span>
                  <span style={{ 
                    fontSize: '12px',
                    padding: '4px 8px',
                    backgroundColor: 
                      module.status === 'ready' ? '#d4edda' : 
                      module.status === 'loading' ? '#fff3cd' : '#f8d7da',
                    color: 
                      module.status === 'ready' ? '#155724' : 
                      module.status === 'loading' ? '#856404' : '#721c24',
                    borderRadius: '4px'
                  }}>
                    {module.status}
                  </span>
                </div>
                {module.error && (
                  <div style={{ 
                    fontSize: '12px',
                    color: '#dc3545',
                    marginBottom: '8px'
                  }}>
                    Error: {module.error}
                  </div>
                )}
                <div style={{ 
                  fontSize: '12px',
                  color: '#666'
                }}>
                  Functions: {module.functions.length} | Memory: {module.memoryUsage.toFixed(1)} MB
                </div>
              </div>
            ))}
          </div>
          
          {optimizationResults.length > 0 && (
            <>
              <h4 style={{ 
                marginTop: '20px'
              }}>
                Optimization Results
              </h4>
              <div style={{ 
                display: 'grid',
                gap: '10px'
              }}>
                {optimizationResults.map((result, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '15px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '8px'
                    }}
                  >
                    <div style={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px'
                    }}>
                      <span style={{ 
                        fontWeight: 'bold'
                      }}>
                        {result.moduleName}
                      </span>
                      <span style={{ 
                        fontWeight: 'bold',
                        color: '#00F3FF'
                      }}>
                        {result.speedup.toFixed(1)}x faster
                      </span>
                    </div>
                    <div style={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '14px'
                    }}>
                      <span>Memory saved: {result.memorySaved.toFixed(1)} MB</span>
                      <span>Time: {result.executionTime.toFixed(2)} ms</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
      
      {/* Tests tab */}
      {activeTab === 'tests' && (
        <div style={{ padding: '20px' }}>
          <div style={{ 
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h3>Performance Tests</h3>
            <button
              onClick={handleRunTests}
              style={{
                padding: '8px 16px',
                backgroundColor: '#00F3FF',
                color: '#000',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Run Tests
            </button>
          </div>
          
          {testResults.length === 0 ? (
            <div style={{ 
              textAlign: 'center',
              padding: '40px',
              color: '#666'
            }}>
              No test results available. Click "Run Tests" to start performance testing.
            </div>
          ) : (
            <div style={{ 
              display: 'grid',
              gap: '15px'
            }}>
              {testResults.map((result, index) => (
                <div
                  key={index}
                  style={{
                    padding: '15px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '8px',
                    borderLeft: `4px solid ${result.passed ? '#28a745' : '#dc3545'}`
                  }}
                >
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '10px'
                  }}>
                    <span style={{ 
                      fontWeight: 'bold'
                    }}>
                      {result.scenario}
                    </span>
                    <span style={{ 
                      padding: '4px 8px',
                      backgroundColor: result.passed ? '#d4edda' : '#f8d7da',
                      color: result.passed ? '#155724' : '#721c24',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      {result.passed ? 'PASSED' : 'FAILED'}
                    </span>
                  </div>
                  
                  <div style={{ 
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '10px',
                    fontSize: '14px'
                  }}>
                    <div>
                      <div>FPS: {result.actualMetrics.fps} (expected: {result.expectedMetrics.fps})</div>
                      <div>Memory: {result.actualMetrics.memoryUsage.toFixed(1)} MB (expected: {result.expectedMetrics.memoryUsage} MB)</div>
                    </div>
                    <div>
                      <div>WASM Modules: {result.wasmStats.loadedModules}/{result.wasmStats.totalModules}</div>
                      <div>Speedup: {result.wasmStats.avgSpeedup}x</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {testResults.length > 0 && (
            <div style={{
              marginTop: '20px',
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <h4>Test Summary</h4>
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                fontSize: '14px'
              }}>
                <div>Tests Run: {testResults.length}</div>
                <div>Passed: {testResults.filter(r => r.passed).length}</div>
                <div>Failed: {testResults.filter(r => !r.passed).length}</div>
                <div>Success Rate: {((testResults.filter(r => r.passed).length / testResults.length) * 100).toFixed(1)}%</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PerformanceDashboard;