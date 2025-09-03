import React, { useState, useEffect } from 'react';
import quantumCryptographyService, { 
  QuantumKeyPair, 
  QuantumSignature, 
  EncryptedData,
  QuantumCryptoAlgorithm
} from './QuantumCryptographyService';

// Quantum cryptography props
interface QuantumCryptographyProps {
  onKeyGenerated?: (keyPair: QuantumKeyPair) => void;
  onSignatureCreated?: (signature: QuantumSignature) => void;
  className?: string;
  style?: React.CSSProperties;
}

// Quantum cryptography component
const QuantumCryptography: React.FC<QuantumCryptographyProps> = ({ 
  onKeyGenerated,
  onSignatureCreated,
  className,
  style
}) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [keyPairs, setKeyPairs] = useState<QuantumKeyPair[]>([]);
  const [signatures, setSignatures] = useState<QuantumSignature[]>([]);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<QuantumCryptoAlgorithm>('dilithium');
  const [messageToSign, setMessageToSign] = useState('');
  const [verificationResult, setVerificationResult] = useState<boolean | null>(null);
  const [encryptionResult, setEncryptionResult] = useState<EncryptedData | null>(null);
  const [decryptionResult, setDecryptionResult] = useState<string | null>(null);
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Initialize quantum cryptography
  useEffect(() => {
    const initializeQuantumCryptography = async () => {
      try {
        // Initialize quantum cryptography service
        await quantumCryptographyService.initialize();
        setIsInitialized(true);
        
        console.log('QuantumCryptography: Initialized');
      } catch (err) {
        console.error('Failed to initialize quantum cryptography:', err);
        setError('Failed to initialize quantum cryptography service');
      }
    };
    
    initializeQuantumCryptography();
    
    // Clean up
    return () => {
      quantumCryptographyService.destroy();
    };
  }, []);
  
  // Refresh key pairs and signatures
  const refreshData = async () => {
    if (!isInitialized) return;
    
    try {
      // Get key pairs
      const keyPairList = quantumCryptographyService.listKeyPairs();
      setKeyPairs(keyPairList);
      
      // Get signatures
      const signatureList = quantumCryptographyService.listSignatures();
      setSignatures(signatureList);
    } catch (err) {
      console.error('Failed to refresh data:', err);
    }
  };
  
  // Generate key pair
  const handleGenerateKeyPair = async () => {
    if (isGeneratingKey || !isInitialized) return;
    
    try {
      setIsGeneratingKey(true);
      setError(null);
      
      console.log(`QuantumCryptography: Generating ${selectedAlgorithm} key pair`);
      
      // Generate key pair
      const keyPair = await quantumCryptographyService.generateKeyPair(selectedAlgorithm);
      
      // Refresh data
      await refreshData();
      
      console.log('QuantumCryptography: Key pair generated', keyPair);
      
      // Notify parent
      if (onKeyGenerated) {
        onKeyGenerated(keyPair);
      }
    } catch (err) {
      console.error('Failed to generate key pair:', err);
      setError('Failed to generate key pair');
    } finally {
      setIsGeneratingKey(false);
    }
  };
  
  // Sign message
  const handleSignMessage = async () => {
    if (isSigning || !isInitialized || !messageToSign || keyPairs.length === 0) return;
    
    try {
      setIsSigning(true);
      setError(null);
      setVerificationResult(null);
      
      console.log(`QuantumCryptography: Signing message with ${selectedAlgorithm}`);
      
      // Use first key pair for signing (in a real app, user would select)
      const keyPair = keyPairs[0];
      
      // Sign message
      const signature = await quantumCryptographyService.signMessage(
        messageToSign, 
        keyPair.privateKey, 
        selectedAlgorithm
      );
      
      // Refresh data
      await refreshData();
      
      console.log('QuantumCryptography: Message signed', signature);
      
      // Notify parent
      if (onSignatureCreated) {
        onSignatureCreated(signature);
      }
    } catch (err) {
      console.error('Failed to sign message:', err);
      setError('Failed to sign message');
    } finally {
      setIsSigning(false);
    }
  };
  
  // Verify signature
  const handleVerifySignature = async () => {
    if (isVerifying || !isInitialized || signatures.length === 0 || !messageToSign) return;
    
    try {
      setIsVerifying(true);
      setError(null);
      
      console.log(`QuantumCryptography: Verifying ${selectedAlgorithm} signature`);
      
      // Use latest signature for verification
      const signature = signatures[signatures.length - 1];
      
      // Verify signature
      const isValid = await quantumCryptographyService.verifySignature(
        messageToSign,
        signature.signature,
        signature.publicKey,
        selectedAlgorithm
      );
      
      setVerificationResult(isValid);
      
      console.log(`QuantumCryptography: Signature verification result: ${isValid}`);
    } catch (err) {
      console.error('Failed to verify signature:', err);
      setError('Failed to verify signature');
    } finally {
      setIsVerifying(false);
    }
  };
  
  // Encrypt data
  const handleEncryptData = async () => {
    if (isEncrypting || !isInitialized || keyPairs.length === 0) return;
    
    try {
      setIsEncrypting(true);
      setError(null);
      setEncryptionResult(null);
      setDecryptionResult(null);
      
      console.log(`QuantumCryptography: Encrypting data with ${selectedAlgorithm}`);
      
      // Use first key pair for encryption
      const keyPair = keyPairs[0];
      
      // Encrypt data
      const encryptedData = await quantumCryptographyService.encryptData(
        messageToSign || 'Sample data to encrypt',
        keyPair.publicKey,
        selectedAlgorithm === 'dilithium' ? 'kyber' : selectedAlgorithm
      );
      
      setEncryptionResult(encryptedData);
      
      console.log('QuantumCryptography: Data encrypted', encryptedData);
    } catch (err) {
      console.error('Failed to encrypt data:', err);
      setError('Failed to encrypt data');
    } finally {
      setIsEncrypting(false);
    }
  };
  
  // Decrypt data
  const handleDecryptData = async () => {
    if (isDecrypting || !isInitialized || !encryptionResult || keyPairs.length === 0) return;
    
    try {
      setIsDecrypting(true);
      setError(null);
      setDecryptionResult(null);
      
      console.log(`QuantumCryptography: Decrypting data with ${selectedAlgorithm}`);
      
      // Use first key pair for decryption
      const keyPair = keyPairs[0];
      
      // Decrypt data
      const decryptedData = await quantumCryptographyService.decryptData(
        encryptionResult,
        keyPair.privateKey
      );
      
      setDecryptionResult(decryptedData);
      
      console.log('QuantumCryptography: Data decrypted', decryptedData);
    } catch (err) {
      console.error('Failed to decrypt data:', err);
      setError('Failed to decrypt data');
    } finally {
      setIsDecrypting(false);
    }
  };
  
  // Get algorithm description
  const getAlgorithmDescription = (algorithm: QuantumCryptoAlgorithm): string => {
    switch (algorithm) {
      case 'dilithium':
        return 'Lattice-based digital signature scheme';
      case 'kyber':
        return 'Lattice-based key encapsulation mechanism';
      case 'sphincs':
        return 'Hash-based signature scheme';
      case 'falcon':
        return 'Lattice-based signature scheme with compact keys';
      case 'rainbow':
        return 'Multivariate signature scheme';
      default:
        return 'Quantum-resistant cryptographic algorithm';
    }
  };
  
  // Refresh data on initialization
  useEffect(() => {
    if (isInitialized) {
      refreshData();
    }
  }, [isInitialized]);
  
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
          Quantum Cryptography
        </h2>
        
        <div style={{
          padding: '8px 15px',
          backgroundColor: isInitialized 
            ? 'rgba(40, 167, 69, 0.2)' 
            : 'rgba(255, 193, 7, 0.2)',
          color: isInitialized ? '#28a745' : '#ffc107',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: 'bold'
        }}>
          {isInitialized ? '🟢 Quantum Ready' : '🟡 Initializing...'}
        </div>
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
            🔐
          </div>
          <div>Initializing quantum cryptography service...</div>
        </div>
      ) : (
        <>
          {/* Algorithm selection */}
          <div style={{
            marginBottom: '25px',
            padding: '20px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px'
          }}>
            <h3 style={{ 
              color: '#00F3FF',
              margin: '0 0 15px 0'
            }}>
              Algorithm Selection
            </h3>
            
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '15px'
            }}>
              {(['dilithium', 'kyber', 'sphincs', 'falcon', 'rainbow'] as QuantumCryptoAlgorithm[]).map((algorithm) => (
                <button
                  key={algorithm}
                  onClick={() => setSelectedAlgorithm(algorithm)}
                  style={{
                    padding: '15px',
                    backgroundColor: selectedAlgorithm === algorithm
                      ? 'rgba(0, 243, 255, 0.3)'
                      : 'rgba(255, 255, 255, 0.05)',
                    border: `1px solid ${selectedAlgorithm === algorithm ? '#00F3FF' : 'rgba(255, 255, 255, 0.1)'}`,
                    borderRadius: '8px',
                    color: selectedAlgorithm === algorithm ? '#00F3FF' : '#ffffff',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = selectedAlgorithm === algorithm
                      ? 'rgba(0, 243, 255, 0.4)'
                      : 'rgba(255, 255, 255, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = selectedAlgorithm === algorithm
                      ? 'rgba(0, 243, 255, 0.3)'
                      : 'rgba(255, 255, 255, 0.05)';
                  }}
                >
                  <div style={{ 
                    fontWeight: 'bold',
                    marginBottom: '5px',
                    textTransform: 'uppercase'
                  }}>
                    {algorithm}
                  </div>
                  <div style={{ 
                    fontSize: '12px',
                    color: '#cccccc'
                  }}>
                    {getAlgorithmDescription(algorithm)}
                  </div>
                </button>
              ))}
            </div>
          </div>
          
          {/* Key management */}
          <div style={{
            marginBottom: '25px',
            padding: '20px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px'
          }}>
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '15px'
            }}>
              <h3 style={{ 
                color: '#00F3FF',
                margin: '0'
              }}>
                Key Management
              </h3>
              <button
                onClick={handleGenerateKeyPair}
                disabled={isGeneratingKey}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: isGeneratingKey ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}
              >
                {isGeneratingKey ? 'Generating...' : 'Generate Key Pair'}
              </button>
            </div>
            
            {keyPairs.length === 0 ? (
              <div style={{ 
                textAlign: 'center',
                padding: '30px',
                color: '#6c757d'
              }}>
                No key pairs generated. Click "Generate Key Pair" to create quantum-resistant keys.
              </div>
            ) : (
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: '15px'
              }}>
                {keyPairs.map((keyPair, index) => (
                  <div
                    key={keyPair.publicKey}
                    style={{
                      padding: '15px',
                      backgroundColor: 'rgba(0, 0, 0, 0.2)',
                      borderRadius: '8px',
                      border: '1px solid rgba(255, 255, 255, 0.1)'
                    }}
                  >
                    <div style={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px'
                    }}>
                      <div style={{ 
                        fontWeight: 'bold',
                        color: '#00F3FF'
                      }}>
                        Key Pair #{index + 1}
                      </div>
                      <div style={{ 
                        fontSize: '12px',
                        color: '#999'
                      }}>
                        {keyPair.algorithm}
                      </div>
                    </div>
                    
                    <div style={{ 
                      marginBottom: '10px'
                    }}>
                      <div style={{ 
                        fontSize: '12px',
                        color: '#999',
                        marginBottom: '5px'
                      }}>
                        Public Key
                      </div>
                      <div style={{ 
                        fontFamily: 'monospace',
                        fontSize: '11px',
                        backgroundColor: 'rgba(0, 0, 0, 0.3)',
                        padding: '8px',
                        borderRadius: '4px',
                        wordBreak: 'break-all'
                      }}>
                        {keyPair.publicKey.substring(0, 32)}...
                      </div>
                    </div>
                    
                    <div>
                      <div style={{ 
                        fontSize: '12px',
                        color: '#999',
                        marginBottom: '5px'
                      }}>
                        Created
                      </div>
                      <div style={{ 
                        fontSize: '12px'
                      }}>
                        {new Date(keyPair.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Message signing and verification */}
          <div style={{
            marginBottom: '25px',
            padding: '20px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px'
          }}>
            <h3 style={{ 
              color: '#00F3FF',
              margin: '0 0 15px 0'
            }}>
              Message Signing & Verification
            </h3>
            
            <div style={{ 
              marginBottom: '20px'
            }}>
              <label style={{ 
                display: 'block',
                marginBottom: '8px',
                fontWeight: 'bold'
              }}>
                Message to Sign/Verify
              </label>
              <textarea
                value={messageToSign}
                onChange={(e) => setMessageToSign(e.target.value)}
                placeholder="Enter message to sign and verify..."
                style={{
                  width: '100%',
                  height: '100px',
                  padding: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '6px',
                  color: '#ffffff',
                  resize: 'vertical'
                }}
              />
            </div>
            
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '15px',
              marginBottom: '20px'
            }}>
              <button
                onClick={handleSignMessage}
                disabled={isSigning || !messageToSign || keyPairs.length === 0}
                style={{
                  padding: '12px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: isSigning || !messageToSign || keyPairs.length === 0 ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold'
                }}
              >
                {isSigning ? 'Signing...' : 'Sign Message'}
              </button>
              
              <button
                onClick={handleVerifySignature}
                disabled={isVerifying || signatures.length === 0 || !messageToSign}
                style={{
                  padding: '12px',
                  backgroundColor: 'rgba(0, 243, 255, 0.2)',
                  color: '#00F3FF',
                  border: '1px solid #00F3FF',
                  borderRadius: '6px',
                  cursor: isVerifying || signatures.length === 0 || !messageToSign ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold'
                }}
              >
                {isVerifying ? 'Verifying...' : 'Verify Signature'}
              </button>
            </div>
            
            {verificationResult !== null && (
              <div style={{
                padding: '15px',
                backgroundColor: verificationResult 
                  ? 'rgba(40, 167, 69, 0.2)' 
                  : 'rgba(220, 53, 69, 0.2)',
                border: `1px solid ${verificationResult ? '#28a745' : '#dc3545'}`,
                borderRadius: '6px',
                marginBottom: '20px'
              }}>
                <div style={{ 
                  fontWeight: 'bold',
                  color: verificationResult ? '#28a745' : '#dc3545'
                }}>
                  Verification {verificationResult ? 'Successful' : 'Failed'}
                </div>
                <div style={{ 
                  fontSize: '14px',
                  marginTop: '5px'
                }}>
                  {verificationResult 
                    ? 'The signature is valid and the message has not been tampered with.'
                    : 'The signature is invalid. The message may have been tampered with or signed with a different key.'}
                </div>
              </div>
            )}
            
            {signatures.length > 0 && (
              <div>
                <h4 style={{ 
                  color: '#00F3FF',
                  margin: '0 0 15px 0'
                }}>
                  Recent Signatures
                </h4>
                
                <div style={{ 
                  display: 'grid',
                  gridTemplateColumns: '1fr',
                  gap: '10px'
                }}>
                  {signatures.slice(-3).reverse().map((signature, index) => (
                    <div
                      key={signature.signature}
                      style={{
                        padding: '12px',
                        backgroundColor: 'rgba(0, 0, 0, 0.2)',
                        borderRadius: '6px',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                      }}
                    >
                      <div style={{ 
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '8px'
                      }}>
                        <div style={{ 
                          fontWeight: 'bold',
                          fontSize: '12px'
                        }}>
                          Signature #{signatures.length - index}
                        </div>
                        <div style={{ 
                          fontSize: '11px',
                          color: '#999'
                        }}>
                          {signature.algorithm}
                        </div>
                      </div>
                      
                      <div style={{ 
                        fontFamily: 'monospace',
                        fontSize: '10px',
                        backgroundColor: 'rgba(0, 0, 0, 0.3)',
                        padding: '6px',
                        borderRadius: '3px',
                        marginBottom: '8px',
                        wordBreak: 'break-all'
                      }}>
                        {signature.signature.substring(0, 40)}...
                      </div>
                      
                      <div style={{ 
                        fontSize: '11px',
                        color: '#999'
                      }}>
                        {new Date(signature.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {/* Encryption and decryption */}
          <div style={{
            marginBottom: '25px',
            padding: '20px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px'
          }}>
            <h3 style={{ 
              color: '#00F3FF',
              margin: '0 0 15px 0'
            }}>
              Encryption & Decryption
            </h3>
            
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '15px',
              marginBottom: '20px'
            }}>
              <button
                onClick={handleEncryptData}
                disabled={isEncrypting || keyPairs.length === 0}
                style={{
                  padding: '12px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: isEncrypting || keyPairs.length === 0 ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold'
                }}
              >
                {isEncrypting ? 'Encrypting...' : 'Encrypt Data'}
              </button>
              
              <button
                onClick={handleDecryptData}
                disabled={isDecrypting || !encryptionResult || keyPairs.length === 0}
                style={{
                  padding: '12px',
                  backgroundColor: 'rgba(0, 243, 255, 0.2)',
                  color: '#00F3FF',
                  border: '1px solid #00F3FF',
                  borderRadius: '6px',
                  cursor: isDecrypting || !encryptionResult || keyPairs.length === 0 ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold'
                }}
              >
                {isDecrypting ? 'Decrypting...' : 'Decrypt Data'}
              </button>
            </div>
            
            {encryptionResult && (
              <div style={{
                padding: '15px',
                backgroundColor: 'rgba(0, 243, 255, 0.1)',
                border: '1px solid rgba(0, 243, 255, 0.3)',
                borderRadius: '6px',
                marginBottom: '20px'
              }}>
                <h4 style={{ 
                  color: '#00F3FF',
                  margin: '0 0 10px 0'
                }}>
                  Encrypted Data
                </h4>
                
                <div style={{ 
                  marginBottom: '10px'
                }}>
                  <div style={{ 
                    fontSize: '12px',
                    color: '#999',
                    marginBottom: '5px'
                  }}>
                    Ciphertext
                  </div>
                  <div style={{ 
                    fontFamily: 'monospace',
                    fontSize: '11px',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    padding: '8px',
                    borderRadius: '4px',
                    wordBreak: 'break-all'
                  }}>
                    {encryptionResult.ciphertext.substring(0, 50)}...
                  </div>
                </div>
                
                <div style={{ 
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px',
                  fontSize: '12px'
                }}>
                  <div>
                    <div style={{ 
                      color: '#999',
                      marginBottom: '3px'
                    }}>
                      Algorithm
                    </div>
                    <div>{encryptionResult.algorithm}</div>
                  </div>
                  
                  <div>
                    <div style={{ 
                      color: '#999',
                      marginBottom: '3px'
                    }}>
                      Nonce
                    </div>
                    <div style={{ 
                      fontFamily: 'monospace'
                    }}>
                      {encryptionResult.nonce}
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ 
                      color: '#999',
                      marginBottom: '3px'
                    }}>
                      Auth Tag
                    </div>
                    <div style={{ 
                      fontFamily: 'monospace'
                    }}>
                      {encryptionResult.tag}
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ 
                      color: '#999',
                      marginBottom: '3px'
                    }}>
                      Timestamp
                    </div>
                    <div>
                      {new Date(encryptionResult.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {decryptionResult && (
              <div style={{
                padding: '15px',
                backgroundColor: 'rgba(40, 167, 69, 0.1)',
                border: '1px solid #28a745',
                borderRadius: '6px'
              }}>
                <h4 style={{ 
                  color: '#28a745',
                  margin: '0 0 10px 0'
                }}>
                  Decrypted Data
                </h4>
                
                <div style={{ 
                  fontFamily: 'monospace',
                  fontSize: '14px',
                  backgroundColor: 'rgba(0, 0, 0, 0.3)',
                  padding: '12px',
                  borderRadius: '4px',
                  wordBreak: 'break-all'
                }}>
                  {decryptionResult}
                </div>
              </div>
            )}
          </div>
          
          {/* Error display */}
          {error && (
            <div style={{
              padding: '15px',
              backgroundColor: 'rgba(220, 53, 69, 0.2)',
              border: '1px solid #dc3545',
              borderRadius: '8px',
              color: '#dc3545',
              marginBottom: '25px'
            }}>
              {error}
            </div>
          )}
          
          {/* Quantum cryptography information */}
          <div style={{
            padding: '20px',
            backgroundColor: 'rgba(0, 243, 255, 0.1)',
            border: '1px solid rgba(0, 243, 255, 0.3)',
            borderRadius: '8px'
          }}>
            <div style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '15px'
            }}>
              <div style={{ 
                fontSize: '24px'
              }}>
                🔐
              </div>
              <div style={{ 
                fontWeight: 'bold',
                color: '#00F3FF'
              }}>
                Quantum-Resistant Cryptography
              </div>
            </div>
            
            <p style={{ 
              margin: '0 0 15px 0',
              lineHeight: '1.6',
              color: '#cccccc'
            }}>
              This system implements post-quantum cryptographic algorithms that remain secure even against 
              attacks by quantum computers. Traditional cryptographic methods like RSA and ECC will become 
              vulnerable once sufficiently powerful quantum computers are developed.
            </p>
            
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '15px',
              fontSize: '14px'
            }}>
              <div>
                <div style={{ 
                  fontWeight: 'bold',
                  marginBottom: '5px',
                  color: '#00F3FF'
                }}>
                  Security Benefits
                </div>
                <ul style={{ 
                  margin: '0 0 15px 20px',
                  padding: 0
                }}>
                  <li>Resistance to quantum computer attacks</li>
                  <li>Future-proof security assurance</li>
                  <li>NIST-standardized algorithms</li>
                  <li>Enhanced data protection</li>
                </ul>
              </div>
              
              <div>
                <div style={{ 
                  fontWeight: 'bold',
                  marginBottom: '5px',
                  color: '#00F3FF'
                }}>
                  Implementation
                </div>
                <ul style={{ 
                  margin: '0 0 15px 20px',
                  padding: 0
                }}>
                  <li>Digital signatures with Dilithium</li>
                  <li>Key exchange with Kyber</li>
                  <li>Hash-based signatures with SPHINCS+</li>
                  <li>Lattice-based cryptography</li>
                </ul>
              </div>
            </div>
            
            <div style={{ 
              fontSize: '12px',
              color: '#999',
              textAlign: 'center'
            }}>
              Powered by NIST Post-Quantum Cryptography Standardization
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default QuantumCryptography;