import React, { useState, useEffect } from 'react';
import quantumComputingService, { 
  QuantumOptimizationProblem, 
  QuantumOptimizationResult 
} from './QuantumComputingService';

// Quantum optimization props
interface QuantumOptimizationProps {
  onOptimizationComplete?: (result: QuantumOptimizationResult) => void;
  className?: string;
  style?: React.CSSProperties;
}

// Quantum optimization component
const QuantumOptimization: React.FC<QuantumOptimizationProps> = ({ 
  onOptimizationComplete,
  className,
  style
}) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [problem, setProblem] = useState<QuantumOptimizationProblem>({
    objective: 'minimize',
    variables: 3,
    constraints: []
  });
  const [result, setResult] = useState<QuantumOptimizationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantumStatus, setQuantumStatus] = useState<{
    available: boolean;
    queueLength: number;
    estimatedWaitTime: number;
    hardware: string;
  } | null>(null);
  
  // Initialize quantum optimization
  useEffect(() => {
    const initializeQuantumOptimization = async () => {
      try {
        // Initialize quantum computing service
        await quantumComputingService.initialize(false); // Use simulation mode
        setIsInitialized(true);
        
        // Get quantum computer status
        const status = await quantumComputingService.getQuantumComputerStatus();
        setQuantumStatus(status);
        
        console.log('QuantumOptimization: Initialized');
      } catch (err) {
        console.error('Failed to initialize quantum optimization:', err);
        setError('Failed to initialize quantum optimization service');
      }
    };
    
    initializeQuantumOptimization();
    
    // Clean up
    return () => {
      quantumComputingService.destroy();
    };
  }, []);
  
  // Handle solve optimization
  const handleSolveOptimization = async () => {
    if (isOptimizing || !isInitialized) return;
    
    try {
      setIsOptimizing(true);
      setError(null);
      setResult(null);
      
      console.log('QuantumOptimization: Solving optimization problem', problem);
      
      // Solve optimization problem
      const optimizationResult = await quantumComputingService.solveOptimizationProblem(problem);
      
      setResult(optimizationResult);
      
      console.log('QuantumOptimization: Optimization completed', optimizationResult);
      
      // Notify parent
      if (onOptimizationComplete) {
        onOptimizationComplete(optimizationResult);
      }
    } catch (err) {
      console.error('Failed to solve optimization problem:', err);
      setError('Failed to solve optimization problem');
    } finally {
      setIsOptimizing(false);
    }
  };
  
  // Handle add constraint
  const handleAddConstraint = () => {
    setProblem({
      ...problem,
      constraints: [
        ...problem.constraints,
        {
          coefficients: new Array(problem.variables).fill(0),
          bound: 0,
          type: 'le'
        }
      ]
    });
  };
  
  // Handle update constraint
  const handleUpdateConstraint = (index: number, field: string, value: any) => {
    const updatedConstraints = [...problem.constraints];
    (updatedConstraints[index] as any)[field] = value;
    
    setProblem({
      ...problem,
      constraints: updatedConstraints
    });
  };
  
  // Handle update coefficient
  const handleUpdateCoefficient = (constraintIndex: number, coeffIndex: number, value: number) => {
    const updatedConstraints = [...problem.constraints];
    updatedConstraints[constraintIndex].coefficients[coeffIndex] = value;
    
    setProblem({
      ...problem,
      constraints: updatedConstraints
    });
  };
  
  // Handle remove constraint
  const handleRemoveConstraint = (index: number) => {
    const updatedConstraints = [...problem.constraints];
    updatedConstraints.splice(index, 1);
    
    setProblem({
      ...problem,
      constraints: updatedConstraints
    });
  };
  
  // Handle add variable
  const handleAddVariable = () => {
    setProblem({
      ...problem,
      variables: problem.variables + 1,
      constraints: problem.constraints.map(constraint => ({
        ...constraint,
        coefficients: [...constraint.coefficients, 0]
      }))
    });
  };
  
  // Handle remove variable
  const handleRemoveVariable = () => {
    if (problem.variables <= 1) return;
    
    setProblem({
      ...problem,
      variables: problem.variables - 1,
      constraints: problem.constraints.map(constraint => ({
        ...constraint,
        coefficients: constraint.coefficients.slice(0, -1)
      }))
    });
  };
  
  return (
    <div 
      className={className}
      style={{
        ...style,
        padding: '25px',
        backgroundColor: '#050512',
        color: '#ffffff',
        borderRadius: '12px',
        border: '1px solid rgba(0, 243, 255, 0.3)'
      }}
    >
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
          Quantum Optimization
        </h2>
        
        {quantumStatus && (
          <div style={{
            padding: '8px 15px',
            backgroundColor: quantumStatus.available 
              ? 'rgba(40, 167, 69, 0.2)' 
              : 'rgba(220, 53, 69, 0.2)',
            color: quantumStatus.available ? '#28a745' : '#dc3545',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 'bold'
          }}>
            {quantumStatus.available ? '🟢 Quantum Ready' : '🟡 Simulation Mode'}
          </div>
        )}
      </div>
      
      {!isInitialized ? (
        <div style={{
          textAlign: 'center',
          padding: '50px',
          color: '#00F3FF'
        }}>
          <div style={{ 
            fontSize: '48px',
            marginBottom: '20px'
          }}>
            ⚛️
          </div>
          <div>Initializing quantum optimization service...</div>
        </div>
      ) : (
        <>
          {/* Problem configuration */}
          <div style={{
            marginBottom: '30px',
            padding: '20px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px'
          }}>
            <h3 style={{ 
              color: '#00F3FF',
              margin: '0 0 20px 0'
            }}>
              Problem Configuration
            </h3>
            
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px',
              marginBottom: '20px'
            }}>
              <div>
                <label style={{ 
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: 'bold'
                }}>
                  Objective
                </label>
                <select
                  value={problem.objective}
                  onChange={(e) => setProblem({
                    ...problem,
                    objective: e.target.value as 'minimize' | 'maximize'
                  })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '6px',
                    color: '#ffffff'
                  }}
                >
                  <option value="minimize">Minimize</option>
                  <option value="maximize">Maximize</option>
                </select>
              </div>
              
              <div>
                <label style={{ 
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: 'bold'
                }}>
                  Variables ({problem.variables})
                </label>
                <div style={{ 
                  display: 'flex',
                  gap: '10px'
                }}>
                  <button
                    onClick={handleRemoveVariable}
                    disabled={problem.variables <= 1}
                    style={{
                      padding: '10px 15px',
                      backgroundColor: 'rgba(220, 53, 69, 0.2)',
                      color: '#dc3545',
                      border: '1px solid #dc3545',
                      borderRadius: '6px',
                      cursor: problem.variables <= 1 ? 'not-allowed' : 'pointer',
                      fontWeight: 'bold'
                    }}
                  >
                    -
                  </button>
                  <button
                    onClick={handleAddVariable}
                    style={{
                      padding: '10px 15px',
                      backgroundColor: 'rgba(0, 243, 255, 0.2)',
                      color: '#00F3FF',
                      border: '1px solid #00F3FF',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
            
            {/* Constraints */}
            <div>
              <div style={{ 
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px'
              }}>
                <h4 style={{ 
                  color: '#00F3FF',
                  margin: '0'
                }}>
                  Constraints
                </h4>
                <button
                  onClick={handleAddConstraint}
                  style={{
                    padding: '8px 15px',
                    backgroundColor: 'rgba(0, 243, 255, 0.2)',
                    color: '#00F3FF',
                    border: '1px solid #00F3FF',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '12px'
                  }}
                >
                  Add Constraint
                </button>
              </div>
              
              {problem.constraints.length === 0 ? (
                <div style={{ 
                  textAlign: 'center',
                  padding: '30px',
                  color: '#6c757d'
                }}>
                  No constraints defined. Add constraints to limit the solution space.
                </div>
              ) : (
                <div style={{ 
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '15px'
                }}>
                  {problem.constraints.map((constraint, index) => (
                    <div
                      key={index}
                      style={{
                        padding: '15px',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        borderRadius: '8px',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                      }}
                    >
                      <div style={{ 
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '15px'
                      }}>
                        <div style={{ 
                          fontWeight: 'bold',
                          color: '#00F3FF'
                        }}>
                          Constraint {index + 1}
                        </div>
                        <button
                          onClick={() => handleRemoveConstraint(index)}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: 'transparent',
                            color: '#dc3545',
                            border: '1px solid #dc3545',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Remove
                        </button>
                      </div>
                      
                      <div style={{ 
                        display: 'grid',
                        gridTemplateColumns: '1fr auto 1fr',
                        gap: '15px',
                        alignItems: 'center',
                        marginBottom: '15px'
                      }}>
                        <div style={{ 
                          display: 'flex',
                          gap: '10px',
                          alignItems: 'center'
                        }}>
                          {constraint.coefficients.map((coeff, coeffIndex) => (
                            <div
                              key={coeffIndex}
                              style={{ 
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px'
                              }}
                            >
                              <input
                                type="number"
                                step="0.1"
                                value={coeff}
                                onChange={(e) => handleUpdateCoefficient(index, coeffIndex, parseFloat(e.target.value) || 0)}
                                style={{
                                  width: '60px',
                                  padding: '6px',
                                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                  border: '1px solid rgba(255, 255, 255, 0.2)',
                                  borderRadius: '4px',
                                  color: '#ffffff'
                                }}
                              />
                              <span>x{coeffIndex + 1}</span>
                              {coeffIndex < constraint.coefficients.length - 1 && (
                                <span>+</span>
                              )}
                            </div>
                          ))}
                        </div>
                        
                        <select
                          value={constraint.type}
                          onChange={(e) => handleUpdateConstraint(index, 'type', e.target.value)}
                          style={{
                            padding: '6px',
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '4px',
                            color: '#ffffff'
                          }}
                        >
                          <option value="le">≤</option>
                          <option value="ge">≥</option>
                          <option value="eq">=</option>
                        </select>
                        
                        <input
                          type="number"
                          step="0.1"
                          value={constraint.bound}
                          onChange={(e) => handleUpdateConstraint(index, 'bound', parseFloat(e.target.value) || 0)}
                          style={{
                            padding: '6px',
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '4px',
                            color: '#ffffff'
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <button
              onClick={handleSolveOptimization}
              disabled={isOptimizing}
              style={{
                width: '100%',
                padding: '15px',
                backgroundColor: '#00F3FF',
                color: '#000',
                border: 'none',
                borderRadius: '8px',
                cursor: isOptimizing ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
                fontSize: '16px',
                marginTop: '20px'
              }}
            >
              {isOptimizing ? 'Solving with Quantum Computing...' : 'Solve with Quantum Optimization'}
            </button>
          </div>
          
          {/* Error display */}
          {error && (
            <div style={{
              padding: '15px',
              backgroundColor: 'rgba(220, 53, 69, 0.2)',
              border: '1px solid #dc3545',
              borderRadius: '8px',
              color: '#dc3545',
              marginBottom: '20px'
            }}>
              {error}
            </div>
          )}
          
          {/* Results */}
          {result && (
            <div style={{
              padding: '20px',
              backgroundColor: 'rgba(40, 167, 69, 0.1)',
              border: '1px solid #28a745',
              borderRadius: '8px'
            }}>
              <h3 style={{ 
                color: '#28a745',
                margin: '0 0 15px 0'
              }}>
                Optimization Results
              </h3>
              
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '15px',
                marginBottom: '20px'
              }}>
                <div>
                  <div style={{ 
                    fontWeight: 'bold',
                    marginBottom: '5px'
                  }}>
                    Solution Vector
                  </div>
                  <div style={{ 
                    fontFamily: 'monospace',
                    fontSize: '14px'
                  }}>
                    [{result.solution.map(val => val.toFixed(3)).join(', ')}]
                  </div>
                </div>
                
                <div>
                  <div style={{ 
                    fontWeight: 'bold',
                    marginBottom: '5px'
                  }}>
                    Objective Value
                  </div>
                  <div style={{ 
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: '#00F3FF'
                  }}>
                    {result.objectiveValue.toFixed(6)}
                  </div>
                </div>
              </div>
              
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '15px',
                fontSize: '14px'
              }}>
                <div>
                  <div style={{ 
                    fontWeight: 'bold',
                    marginBottom: '5px'
                  }}>
                    Iterations
                  </div>
                  <div>{result.iterations}</div>
                </div>
                
                <div>
                  <div style={{ 
                    fontWeight: 'bold',
                    marginBottom: '5px'
                  }}>
                    Execution Time
                  </div>
                  <div>{result.executionTime} ms</div>
                </div>
                
                <div>
                  <div style={{ 
                    fontWeight: 'bold',
                    marginBottom: '5px'
                  }}>
                    Status
                  </div>
                  <div style={{ 
                    color: result.success ? '#28a745' : '#dc3545'
                  }}>
                    {result.success ? 'Success' : 'Failed'}
                  </div>
                </div>
                
                {result.error && (
                  <div>
                    <div style={{ 
                      fontWeight: 'bold',
                      marginBottom: '5px'
                    }}>
                      Error
                    </div>
                    <div style={{ 
                      color: '#dc3545'
                    }}>
                      {result.error}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Quantum information */}
          <div style={{
            marginTop: '25px',
            padding: '15px',
            backgroundColor: 'rgba(0, 243, 255, 0.1)',
            border: '1px solid rgba(0, 243, 255, 0.3)',
            borderRadius: '8px',
            fontSize: '12px'
          }}>
            <div style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '10px'
            }}>
              <div style={{ 
                fontSize: '18px'
              }}>
                ⚛️
              </div>
              <div style={{ 
                fontWeight: 'bold',
                color: '#00F3FF'
              }}>
                Quantum Computing Information
              </div>
            </div>
            
            <p style={{ 
              margin: '0 0 10px 0',
              lineHeight: '1.6'
            }}>
              This optimization uses quantum algorithms to find solutions to complex mathematical problems. 
              Quantum computing can potentially solve certain optimization problems exponentially faster than classical computers.
            </p>
            
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              fontSize: '11px'
            }}>
              <div>
                <div style={{ 
                  fontWeight: 'bold',
                  marginBottom: '3px'
                }}>
                  Algorithms Used
                </div>
                <div>Quantum Approximate Optimization Algorithm (QAOA)</div>
              </div>
              
              <div>
                <div style={{ 
                  fontWeight: 'bold',
                  marginBottom: '3px'
                }}>
                  Quantum Advantage
                </div>
                <div>Exponential speedup for certain NP-hard problems</div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default QuantumOptimization;