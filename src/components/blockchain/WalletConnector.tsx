import React, { useState, useEffect } from 'react';
import blockchainService, { 
  BlockchainConfig 
} from './BlockchainService';

// Wallet connector props
interface WalletConnectorProps {
  onConnect?: (account: string) => void;
  onDisconnect?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

// Supported wallets
type SupportedWallet = 
  | 'metamask'
  | 'walletconnect'
  | 'coinbase'
  | 'phantom'
  | 'other';

// Wallet info
interface WalletInfo {
  name: string;
  icon: string;
  description: string;
  isInstalled: boolean;
  connectFunction: () => Promise<string>;
}

// Wallet connector component
const WalletConnector: React.FC<WalletConnectorProps> = ({ 
  onConnect,
  onDisconnect,
  className,
  style
}) => {
  const [account, setAccount] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>('0');
  const [isConnecting, setIsConnecting] = useState(false);
  const [showWalletSelector, setShowWalletSelector] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [network, setNetwork] = useState<BlockchainConfig | null>(null);
  
  // Initialize wallet connector
  useEffect(() => {
    const initializeWallet = async () => {
      try {
        // Get network info
        const networkInfo = blockchainService.getNetworkConfigInfo();
        setNetwork(networkInfo);
        
        // Check if already connected
        const currentAccount = await blockchainService.getCurrentAccount();
        if (currentAccount) {
          setAccount(currentAccount);
          await loadAccountData(currentAccount);
        }
        
        // Listen for account changes
        if (typeof window.ethereum !== 'undefined') {
          window.ethereum.on('accountsChanged', handleAccountsChanged);
          window.ethereum.on('chainChanged', handleChainChanged);
          window.ethereum.on('disconnect', handleDisconnect);
        }
      } catch (err) {
        console.error('Failed to initialize wallet connector:', err);
      }
    };
    
    initializeWallet();
    
    // Clean up
    return () => {
      if (typeof window.ethereum !== 'undefined') {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
        window.ethereum.removeListener('disconnect', handleDisconnect);
      }
    };
  }, []);
  
  // Handle accounts changed
  const handleAccountsChanged = async (accounts: string[]) => {
    if (accounts.length === 0) {
      // Disconnected
      setAccount(null);
      setBalance('0');
      if (onDisconnect) {
        onDisconnect();
      }
    } else {
      // Account changed
      const newAccount = accounts[0];
      setAccount(newAccount);
      await loadAccountData(newAccount);
      if (onConnect) {
        onConnect(newAccount);
      }
    }
  };
  
  // Handle chain changed
  const handleChainChanged = async (_chainId: string) => {
    // Chain changed, reload page to refresh connection
    window.location.reload();
  };
  
  // Handle disconnect
  const handleDisconnect = () => {
    setAccount(null);
    setBalance('0');
    if (onDisconnect) {
      onDisconnect();
    }
  };
  
  // Load account data
  const loadAccountData = async (accountAddress: string) => {
    try {
      // Load account balance
      const accountBalance = await blockchainService.getAccountBalance(accountAddress);
      setBalance(accountBalance);
    } catch (err) {
      console.error('Failed to load account data:', err);
    }
  };
  
  // Get available wallets
  const getAvailableWallets = (): WalletInfo[] => {
    const wallets: WalletInfo[] = [];
    
    // MetaMask
    wallets.push({
      name: 'MetaMask',
      icon: '🦊',
      description: 'Popular browser extension wallet',
      isInstalled: typeof window.ethereum !== 'undefined' && 
                   window.ethereum.isMetaMask !== undefined,
      connectFunction: async () => {
        if (typeof window.ethereum === 'undefined') {
          throw new Error('MetaMask not installed');
        }
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        return accounts[0];
      }
    });
    
    // WalletConnect
    wallets.push({
      name: 'WalletConnect',
      icon: '🔗',
      description: 'Connect with mobile wallet',
      isInstalled: true, // Always available
      connectFunction: async () => {
        // In a real implementation, this would use WalletConnect SDK
        throw new Error('WalletConnect not implemented in this demo');
      }
    });
    
    // Coinbase Wallet
    wallets.push({
      name: 'Coinbase Wallet',
      icon: ' Coinbase',
      description: 'Coinbase mobile wallet',
      isInstalled: typeof window.ethereum !== 'undefined' && 
                   window.ethereum.isCoinbaseWallet !== undefined,
      connectFunction: async () => {
        if (typeof window.ethereum === 'undefined') {
          throw new Error('Coinbase Wallet not installed');
        }
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        return accounts[0];
      }
    });
    
    // Phantom (Solana)
    wallets.push({
      name: 'Phantom',
      icon: '👻',
      description: 'Solana wallet',
      isInstalled: (window as any).phantom?.solana?.isConnected !== undefined,
      connectFunction: async () => {
        // In a real implementation, this would use Phantom SDK
        throw new Error('Phantom not implemented in this demo');
      }
    });
    
    return wallets;
  };
  
  // Connect wallet
  const connectWallet = async (wallet: WalletInfo) => {
    try {
      setIsConnecting(true);
      setError(null);
      setShowWalletSelector(false);
      
      // Connect using wallet function
      const accountAddress = await wallet.connectFunction();
      setAccount(accountAddress);
      
      // Load account data
      await loadAccountData(accountAddress);
      
      console.log(`WalletConnector: Connected with ${wallet.name}`);
      
      // Notify parent
      if (onConnect) {
        onConnect(accountAddress);
      }
    } catch (err) {
      console.error('Failed to connect wallet:', err);
      setError(err instanceof Error ? err.message : 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };
  
  // Disconnect wallet
  const disconnectWallet = async () => {
    try {
      // In a real implementation, this would disconnect from the wallet
      setAccount(null);
      setBalance('0');
      
      console.log('WalletConnector: Disconnected');
      
      // Notify parent
      if (onDisconnect) {
        onDisconnect();
      }
    } catch (err) {
      console.error('Failed to disconnect wallet:', err);
    }
  };
  
  // Get network name
  const getNetworkName = (): string => {
    if (!network) return 'Unknown';
    
    switch (network.network) {
      case 'ethereum': return 'Ethereum';
      case 'polygon': return 'Polygon';
      case 'bsc': return 'Binance Smart Chain';
      case 'localhost': return 'Local Development';
      default: return network.network;
    }
  };
  
  // Get network color
  const getNetworkColor = (): string => {
    if (!network) return '#6c757d';
    
    switch (network.network) {
      case 'ethereum': return '#627eea';
      case 'polygon': return '#8247e5';
      case 'bsc': return '#f0b90b';
      case 'localhost': return '#00F3FF';
      default: return '#6c757d';
    }
  };
  
  return (
    <div 
      className={className}
      style={{
        ...style,
        position: 'relative'
      }}
    >
      {/* Wallet connection status */}
      {account ? (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '15px',
          padding: '12px 20px',
          backgroundColor: 'rgba(0, 243, 255, 0.1)',
          border: '1px solid rgba(0, 243, 255, 0.3)',
          borderRadius: '30px',
          color: '#00F3FF'
        }}>
          {/* Network indicator */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              backgroundColor: getNetworkColor(),
              borderRadius: '50%'
            }} />
            <span style={{ 
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              {getNetworkName()}
            </span>
          </div>
          
          {/* Account info */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <div style={{
              padding: '4px 10px',
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              borderRadius: '15px',
              fontSize: '12px',
              fontFamily: 'monospace'
            }}>
              {account.substring(0, 6)}...{account.substring(account.length - 4)}
            </div>
            
            <div style={{
              padding: '4px 10px',
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              borderRadius: '15px',
              fontSize: '12px'
            }}>
              {parseFloat(balance).toFixed(4)} {network?.currencySymbol || 'ETH'}
            </div>
          </div>
          
          {/* Disconnect button */}
          <button
            onClick={disconnectWallet}
            style={{
              padding: '6px 12px',
              backgroundColor: 'transparent',
              color: '#dc3545',
              border: '1px solid #dc3545',
              borderRadius: '15px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 'bold'
            }}
          >
            Disconnect
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowWalletSelector(true)}
          disabled={isConnecting}
          style={{
            padding: '12px 24px',
            backgroundColor: '#00F3FF',
            color: '#000',
            border: 'none',
            borderRadius: '30px',
            cursor: isConnecting ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          {isConnecting ? (
            <>
              <div style={{ 
                width: '20px',
                height: '20px',
                border: '2px solid #000',
                borderLeftColor: 'transparent',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }} />
              Connecting...
            </>
          ) : (
            <>
              <div style={{ fontSize: '20px' }}>🦊</div>
              Connect Wallet
            </>
          )}
        </button>
      )}
      
      {/* Wallet selector modal */}
      {showWalletSelector && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000
        }}>
          <div style={{
            backgroundColor: '#050512',
            color: '#ffffff',
            padding: '30px',
            borderRadius: '15px',
            width: '400px',
            maxWidth: '90%',
            textAlign: 'center'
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
                Connect Wallet
              </h2>
              <button
                onClick={() => setShowWalletSelector(false)}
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
            </div>
            
            {error && (
              <div style={{
                padding: '15px',
                backgroundColor: 'rgba(220, 53, 69, 0.2)',
                border: '1px solid #dc3545',
                borderRadius: '8px',
                marginBottom: '20px',
                color: '#dc3545'
              }}>
                {error}
              </div>
            )}
            
            <p style={{ 
              color: '#cccccc',
              marginBottom: '25px',
              lineHeight: '1.6'
            }}>
              Choose a wallet to connect to the blockchain
            </p>
            
            <div style={{ 
              display: 'flex',
              flexDirection: 'column',
              gap: '15px'
            }}>
              {getAvailableWallets().map((wallet) => (
                <button
                  key={wallet.name}
                  onClick={() => connectWallet(wallet)}
                  disabled={!wallet.isInstalled || isConnecting}
                  style={{
                    padding: '15px',
                    backgroundColor: wallet.isInstalled 
                      ? 'rgba(0, 243, 255, 0.1)' 
                      : 'rgba(255, 255, 255, 0.05)',
                    border: `1px solid ${wallet.isInstalled ? 'rgba(0, 243, 255, 0.3)' : 'rgba(255, 255, 255, 0.1)'}`,
                    borderRadius: '10px',
                    color: wallet.isInstalled ? '#00F3FF' : '#6c757d',
                    cursor: wallet.isInstalled && !isConnecting ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    textAlign: 'left',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (wallet.isInstalled && !isConnecting) {
                      e.currentTarget.style.backgroundColor = 'rgba(0, 243, 255, 0.2)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (wallet.isInstalled && !isConnecting) {
                      e.currentTarget.style.backgroundColor = 'rgba(0, 243, 255, 0.1)';
                    }
                  }}
                >
                  <div style={{ 
                    fontSize: '24px'
                  }}>
                    {wallet.icon}
                  </div>
                  <div style={{ 
                    flex: 1,
                    textAlign: 'left'
                  }}>
                    <div style={{ 
                      fontWeight: 'bold',
                      marginBottom: '5px'
                    }}>
                      {wallet.name}
                    </div>
                    <div style={{ 
                      fontSize: '12px',
                      color: wallet.isInstalled ? '#999' : '#6c757d'
                    }}>
                      {wallet.isInstalled ? wallet.description : 'Not installed'}
                    </div>
                  </div>
                  {!wallet.isInstalled && (
                    <div style={{ 
                      fontSize: '12px',
                      color: '#ffc107'
                    }}>
                      Install
                    </div>
                  )}
                </button>
              ))}
            </div>
            
            <div style={{ 
              marginTop: '25px',
              fontSize: '12px',
              color: '#6c757d'
            }}>
              By connecting, you agree to our Terms of Service and Privacy Policy
            </div>
          </div>
        </div>
      )}
      
      {/* Global styles for animations */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default WalletConnector;