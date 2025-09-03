import React, { useState, useEffect } from 'react';
import blockchainService, { 
  NFTInfo, 
  NFTMetadata, 
  SmartContractInfo 
} from './BlockchainService';
import productManagementService, { Product } from '../ecommerce/ProductManagementService';

// NFT marketplace props
interface NFTMarketplaceProps {
  onProductSelect?: (product: Product) => void;
  onNFTSelect?: (nft: NFTInfo) => void;
}

// NFT marketplace component
const NFTMarketplace: React.FC<NFTMarketplaceProps> = ({ 
  onProductSelect,
  onNFTSelect
}) => {
  const [account, setAccount] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>('0');
  const [nfts, setNfts] = useState<NFTInfo[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedNFT, setSelectedNFT] = useState<NFTInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Initialize marketplace
  useEffect(() => {
    const initializeMarketplace = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Initialize blockchain service
        await blockchainService.initialize('localhost');
        
        // Load products
        const allProducts = productManagementService.getProducts();
        setProducts(allProducts);
        
        // Check if already connected
        const currentAccount = await blockchainService.getCurrentAccount();
        if (currentAccount) {
          setAccount(currentAccount);
          await loadAccountData(currentAccount);
        }
        
        // Load NFTs (mock data for demo)
        await loadNFTs();
        
        setIsLoading(false);
      } catch (err) {
        console.error('Failed to initialize marketplace:', err);
        setError('Failed to initialize marketplace. Please try again.');
        setIsLoading(false);
      }
    };
    
    initializeMarketplace();
  }, []);
  
  // Load account data
  const loadAccountData = async (accountAddress: string) => {
    try {
      // Load account balance
      const accountBalance = await blockchainService.getAccountBalance(accountAddress);
      setBalance(accountBalance);
      
      console.log(`NFTMarketplace: Loaded account data for ${accountAddress}`);
    } catch (err) {
      console.error('Failed to load account data:', err);
    }
  };
  
  // Load NFTs
  const loadNFTs = async () => {
    try {
      // In a real implementation, this would fetch NFTs from the blockchain
      // For demo purposes, we'll use mock data
      
      const mockNFTs: NFTInfo[] = [
        {
          tokenId: '1',
          contractAddress: '0x1234567890123456789012345678901234567890',
          owner: '0x0000000000000000000000000000000000000000',
          metadata: {
            name: 'Holographic Headphones #1',
            description: 'Limited edition holographic headphones with immersive 3D audio',
            image: 'https://example.com/headphones-nft.png',
            attributes: [
              { trait_type: 'Category', value: 'Audio' },
              { trait_type: 'Rarity', value: 'Legendary' },
              { trait_type: 'Edition', value: 'Genesis' }
            ]
          },
          uri: 'https://api.example.com/nft/1.json',
          timestamp: Date.now() - 86400000 // 1 day ago
        },
        {
          tokenId: '2',
          contractAddress: '0x1234567890123456789012345678901234567890',
          owner: '0x0000000000000000000000000000000000000000',
          metadata: {
            name: 'AR Smart Glasses #2',
            description: 'Augmented reality smart glasses with gesture control',
            image: 'https://example.com/glasses-nft.png',
            attributes: [
              { trait_type: 'Category', value: 'Wearables' },
              { trait_type: 'Rarity', value: 'Epic' },
              { trait_type: 'Edition', value: 'Collector' }
            ]
          },
          uri: 'https://api.example.com/nft/2.json',
          timestamp: Date.now() - 172800000 // 2 days ago
        },
        {
          tokenId: '3',
          contractAddress: '0x1234567890123456789012345678901234567890',
          owner: '0x0000000000000000000000000000000000000000',
          metadata: {
            name: 'Holographic Display #3',
            description: '3D holographic display for immersive presentations',
            image: 'https://example.com/display-nft.png',
            attributes: [
              { trait_type: 'Category', value: 'Displays' },
              { trait_type: 'Rarity', value: 'Rare' },
              { trait_type: 'Edition', value: 'Limited' }
            ]
          },
          uri: 'https://api.example.com/nft/3.json',
          timestamp: Date.now() - 259200000 // 3 days ago
        }
      ];
      
      setNfts(mockNFTs);
    } catch (err) {
      console.error('Failed to load NFTs:', err);
    }
  };
  
  // Connect wallet
  const connectWallet = async () => {
    if (isConnecting) return;
    
    try {
      setIsConnecting(true);
      setError(null);
      
      // Connect wallet
      const accountAddress = await blockchainService.connectWallet();
      setAccount(accountAddress);
      
      // Load account data
      await loadAccountData(accountAddress);
      
      console.log(`NFTMarketplace: Wallet connected with account ${accountAddress}`);
    } catch (err) {
      console.error('Failed to connect wallet:', err);
      setError('Failed to connect wallet. Please make sure you have a compatible wallet installed.');
    } finally {
      setIsConnecting(false);
    }
  };
  
  // Handle NFT select
  const handleNFTSelect = (nft: NFTInfo) => {
    setSelectedNFT(nft);
    if (onNFTSelect) {
      onNFTSelect(nft);
    }
  };
  
  // Handle product select
  const handleProductSelect = (product: Product) => {
    if (onProductSelect) {
      onProductSelect(product);
    }
  };
  
  // Handle mint NFT
  const handleMintNFT = async (product: Product) => {
    if (!account) {
      alert('Please connect your wallet first');
      return;
    }
    
    try {
      // Create NFT metadata
      const metadata: NFTMetadata = {
        name: `Holographic ${product.name}`,
        description: product.description,
        image: product.images[0] || 'https://example.com/default-nft-image.png',
        attributes: [
          { trait_type: 'Category', value: product.category },
          { trait_type: 'Price', value: `$${product.price}` },
          { trait_type: 'Currency', value: product.currency },
          { trait_type: 'ID', value: product.id }
        ],
        external_url: `https://shop.example.com/products/${product.id}`
      };
      
      // Mint NFT
      const txHash = await blockchainService.mintNFT(metadata);
      
      alert(`NFT minted successfully! Transaction hash: ${txHash.substring(0, 10)}...`);
      
      // Refresh NFTs
      await loadNFTs();
    } catch (err) {
      console.error('Failed to mint NFT:', err);
      alert('Failed to mint NFT. Please try again.');
    }
  };
  
  // Filter NFTs by search query
  const filteredNFTs = searchQuery 
    ? nfts.filter(nft => 
        nft.metadata.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        nft.metadata.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        nft.metadata.attributes.some(attr => 
          String(attr.value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
    : nfts;
  
  // Filter products by search query
  const filteredProducts = searchQuery 
    ? products.filter(product => 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.tags.some(tag => 
          tag.toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
    : products;
  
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
            🔗
          </div>
          <div>Initializing NFT marketplace...</div>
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
      {/* Main content */}
      <div style={{
        flex: 1,
        padding: '30px',
        overflowY: 'auto'
      }}>
        {/* Header */}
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
            NFT Marketplace
          </h1>
          <p style={{ 
            fontSize: '20px',
            color: '#cccccc',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            Own unique holographic products as NFTs on the blockchain
          </p>
        </header>
        
        {/* Wallet connection */}
        <div style={{
          marginBottom: '40px',
          padding: '25px',
          backgroundColor: 'rgba(0, 243, 255, 0.1)',
          border: '2px solid rgba(0, 243, 255, 0.3)',
          borderRadius: '12px',
          textAlign: 'center'
        }}>
          {account ? (
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <div style={{ 
                  fontSize: '18px',
                  fontWeight: 'bold',
                  marginBottom: '5px'
                }}>
                  Wallet Connected
                </div>
                <div style={{ 
                  fontSize: '14px',
                  color: '#00F3FF',
                  fontFamily: 'monospace'
                }}>
                  {account.substring(0, 6)}...{account.substring(account.length - 4)}
                </div>
              </div>
              <div>
                <div style={{ 
                  fontSize: '18px',
                  fontWeight: 'bold',
                  marginBottom: '5px'
                }}>
                  Balance
                </div>
                <div style={{ 
                  fontSize: '16px',
                  color: '#00F3FF'
                }}>
                  {parseFloat(balance).toFixed(4)} ETH
                </div>
              </div>
              <button
                onClick={connectWallet}
                disabled={isConnecting}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: isConnecting ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  fontSize: '16px'
                }}
              >
                {isConnecting ? 'Connecting...' : 'Switch Wallet'}
              </button>
            </div>
          ) : (
            <div>
              <div style={{ 
                fontSize: '18px',
                fontWeight: 'bold',
                marginBottom: '15px'
              }}>
                Connect Your Wallet
              </div>
              <p style={{ 
                color: '#cccccc',
                marginBottom: '20px',
                lineHeight: '1.6'
              }}>
                Connect your Ethereum wallet to start collecting and trading NFTs
              </p>
              <button
                onClick={connectWallet}
                disabled={isConnecting}
                style={{
                  padding: '15px 30px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: isConnecting ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  fontSize: '18px'
                }}
              >
                {isConnecting ? 'Connecting Wallet...' : 'Connect Wallet'}
              </button>
            </div>
          )}
        </div>
        
        {/* Search bar */}
        <div style={{
          marginBottom: '30px',
          display: 'flex',
          justifyContent: 'center'
        }}>
          <div style={{
            position: 'relative',
            width: '100%',
            maxWidth: '600px'
          }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search NFTs and products..."
              style={{
                width: '100%',
                padding: '15px 20px',
                paddingLeft: '50px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '30px',
                color: '#ffffff',
                fontSize: '16px',
                outline: 'none'
              }}
            />
            <div style={{
              position: 'absolute',
              left: '20px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#999'
            }}>
              🔍
            </div>
          </div>
        </div>
        
        {/* NFT Collection */}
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
              NFT Collection
            </h2>
            <div style={{ 
              color: '#999',
              fontSize: '16px'
            }}>
              {filteredNFTs.length} items
            </div>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '30px'
          }}>
            {filteredNFTs.map((nft) => (
              <div
                key={nft.tokenId}
                onClick={() => handleNFTSelect(nft)}
                style={{
                  padding: '25px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(0, 243, 255, 0.1)';
                  e.currentTarget.style.transform = 'translateY(-5px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {/* NFT Image */}
                <div style={{
                  width: '100%',
                  height: '200px',
                  backgroundColor: '#00F3FF',
                  borderRadius: '8px',
                  marginBottom: '20px',
                  backgroundImage: `url(${nft.metadata.image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }} />
                
                {/* NFT Info */}
                <h3 style={{ 
                  margin: '0 0 15px 0',
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: '#00F3FF'
                }}>
                  {nft.metadata.name}
                </h3>
                
                <p style={{ 
                  margin: '0 0 20px 0',
                  fontSize: '14px',
                  color: '#cccccc',
                  lineHeight: '1.6',
                  height: '60px',
                  overflow: 'hidden'
                }}>
                  {nft.metadata.description}
                </p>
                
                {/* Attributes */}
                <div style={{ 
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px',
                  marginBottom: '20px'
                }}>
                  {nft.metadata.attributes.slice(0, 4).map((attr, index) => (
                    <div
                      key={index}
                      style={{
                        padding: '8px',
                        backgroundColor: 'rgba(0, 0, 0, 0.3)',
                        borderRadius: '6px',
                        fontSize: '12px'
                      }}
                    >
                      <div style={{ 
                        color: '#999',
                        marginBottom: '3px'
                      }}>
                        {attr.trait_type}
                      </div>
                      <div style={{ 
                        fontWeight: 'bold',
                        color: '#00F3FF'
                      }}>
                        {String(attr.value)}
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Owner and Token Info */}
                <div style={{ 
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12px',
                  color: '#999'
                }}>
                  <div>
                    Owned by: {nft.owner.substring(0, 6)}...{nft.owner.substring(nft.owner.length - 4)}
                  </div>
                  <div>
                    #{nft.tokenId}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Physical Products */}
        <div>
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
              Physical Products
            </h2>
            <div style={{ 
              color: '#999',
              fontSize: '16px'
            }}>
              {filteredProducts.length} items
            </div>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '25px'
          }}>
            {filteredProducts.map((product) => (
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
                onClick={() => handleProductSelect(product)}
              >
                {/* Product Image */}
                <div style={{
                  width: '100%',
                  height: '150px',
                  backgroundColor: '#00F3FF',
                  borderRadius: '8px',
                  marginBottom: '15px'
                }} />
                
                {/* Product Info */}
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
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMintNFT(product);
                    }}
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
                    Mint NFT
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Sidebar */}
      {selectedNFT && (
        <div style={{
          width: '350px',
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          borderLeft: '1px solid rgba(0, 243, 255, 0.3)',
          padding: '25px',
          overflowY: 'auto'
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
              NFT Details
            </h2>
            <button
              onClick={() => setSelectedNFT(null)}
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
          
          {/* NFT Image */}
          <div style={{
            width: '100%',
            height: '250px',
            backgroundColor: '#00F3FF',
            borderRadius: '8px',
            marginBottom: '25px',
            backgroundImage: `url(${selectedNFT.metadata.image})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }} />
          
          {/* NFT Name */}
          <h1 style={{ 
            color: '#00F3FF',
            fontSize: '24px',
            margin: '0 0 15px 0'
          }}>
            {selectedNFT.metadata.name}
          </h1>
          
          {/* NFT Description */}
          <p style={{ 
            color: '#cccccc',
            lineHeight: '1.6',
            marginBottom: '25px'
          }}>
            {selectedNFT.metadata.description}
          </p>
          
          {/* Attributes */}
          <div style={{ 
            marginBottom: '25px'
          }}>
            <h3 style={{ 
              color: '#00F3FF',
              margin: '0 0 15px 0'
            }}>
              Attributes
            </h3>
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '15px'
            }}>
              {selectedNFT.metadata.attributes.map((attr, index) => (
                <div
                  key={index}
                  style={{
                    padding: '15px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '8px'
                  }}
                >
                  <div style={{ 
                    color: '#999',
                    fontSize: '12px',
                    marginBottom: '5px'
                  }}>
                    {attr.trait_type}
                  </div>
                  <div style={{ 
                    fontWeight: 'bold',
                    color: '#00F3FF',
                    fontSize: '16px'
                  }}>
                    {String(attr.value)}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Ownership Info */}
          <div style={{ 
            marginBottom: '25px'
          }}>
            <h3 style={{ 
              color: '#00F3FF',
              margin: '0 0 15px 0'
            }}>
              Ownership
            </h3>
            <div style={{
              padding: '15px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '8px'
            }}>
              <div style={{ 
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '10px'
              }}>
                <span>Owner:</span>
                <span style={{ 
                  fontFamily: 'monospace',
                  color: '#00F3FF'
                }}>
                  {selectedNFT.owner.substring(0, 6)}...{selectedNFT.owner.substring(selectedNFT.owner.length - 4)}
                </span>
              </div>
              <div style={{ 
                display: 'flex',
                justifyContent: 'space-between'
              }}>
                <span>Token ID:</span>
                <span style={{ 
                  fontFamily: 'monospace',
                  color: '#00F3FF'
                }}>
                  #{selectedNFT.tokenId}
                </span>
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px'
          }}>
            <button
              style={{
                padding: '15px',
                backgroundColor: '#00F3FF',
                color: '#000',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '16px'
              }}
            >
              Transfer
            </button>
            <button
              style={{
                padding: '15px',
                backgroundColor: 'rgba(0, 243, 255, 0.2)',
                color: '#00F3FF',
                border: '1px solid #00F3FF',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '16px'
              }}
            >
              View on Explorer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NFTMarketplace;