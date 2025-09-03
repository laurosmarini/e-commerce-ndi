// Blockchain service
import { ethers, providers, Contract, Signer } from 'ethers';
import Web3 from 'web3';

// Blockchain network configuration
export interface BlockchainConfig {
  network: 'ethereum' | 'polygon' | 'bsc' | 'localhost';
  rpcUrl: string;
  chainId: number;
  explorerUrl: string;
  currencySymbol: string;
  currencyDecimals: number;
}

// NFT metadata
export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes: {
    trait_type: string;
    value: string | number;
  }[];
  external_url?: string;
  animation_url?: string;
  youtube_url?: string;
}

// NFT information
export interface NFTInfo {
  tokenId: string;
  contractAddress: string;
  owner: string;
  metadata: NFTMetadata;
  uri: string;
  timestamp: number;
}

// Smart contract information
export interface SmartContractInfo {
  address: string;
  abi: any[];
  name: string;
  symbol: string;
  totalSupply: number;
  deployedBlock: number;
}

// Blockchain service
class BlockchainService {
  private provider: providers.Provider | null = null;
  private signer: Signer | null = null;
  private web3: Web3 | null = null;
  private config: BlockchainConfig | null = null;
  private isConnected = false;
  
  // Initialize blockchain service
  async initialize(network: 'ethereum' | 'polygon' | 'bsc' | 'localhost' = 'localhost'): Promise<void> {
    try {
      // Set network configuration
      this.config = this.getNetworkConfig(network);
      
      // Initialize provider
      this.provider = new ethers.providers.JsonRpcProvider(this.config.rpcUrl);
      
      // Initialize Web3
      this.web3 = new Web3(this.config.rpcUrl);
      
      // Check connection
      const networkInfo = await this.provider.getNetwork();
      if (networkInfo.chainId !== this.config.chainId) {
        throw new Error(`Invalid chain ID. Expected ${this.config.chainId}, got ${networkInfo.chainId}`);
      }
      
      this.isConnected = true;
      console.log(`BlockchainService: Connected to ${network} network`);
      
    } catch (error) {
      console.error('BlockchainService: Failed to initialize', error);
      throw error;
    }
  }
  
  // Get network configuration
  private getNetworkConfig(network: 'ethereum' | 'polygon' | 'bsc' | 'localhost'): BlockchainConfig {
    switch (network) {
      case 'ethereum':
        return {
          network: 'ethereum',
          rpcUrl: 'https://mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID',
          chainId: 1,
          explorerUrl: 'https://etherscan.io',
          currencySymbol: 'ETH',
          currencyDecimals: 18
        };
      
      case 'polygon':
        return {
          network: 'polygon',
          rpcUrl: 'https://polygon-rpc.com',
          chainId: 137,
          explorerUrl: 'https://polygonscan.com',
          currencySymbol: 'MATIC',
          currencyDecimals: 18
        };
      
      case 'bsc':
        return {
          network: 'bsc',
          rpcUrl: 'https://bsc-dataseed.binance.org',
          chainId: 56,
          explorerUrl: 'https://bscscan.com',
          currencySymbol: 'BNB',
          currencyDecimals: 18
        };
      
      case 'localhost':
      default:
        return {
          network: 'localhost',
          rpcUrl: 'http://localhost:8545',
          chainId: 1337,
          explorerUrl: 'http://localhost:8545',
          currencySymbol: 'ETH',
          currencyDecimals: 18
        };
    }
  }
  
  // Connect wallet
  async connectWallet(): Promise<string> {
    if (!this.provider) {
      throw new Error('Blockchain service not initialized');
    }
    
    try {
      // Check if MetaMask or other wallet is available
      if (typeof window.ethereum !== 'undefined') {
        // Request account access
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const account = accounts[0];
        
        // Set signer
        this.signer = this.provider.getSigner(account);
        
        console.log(`BlockchainService: Wallet connected with account ${account}`);
        return account;
      } else {
        throw new Error('No Ethereum wallet found. Please install MetaMask or another compatible wallet.');
      }
    } catch (error) {
      console.error('BlockchainService: Failed to connect wallet', error);
      throw error;
    }
  }
  
  // Get account balance
  async getAccountBalance(address: string): Promise<string> {
    if (!this.provider) {
      throw new Error('Blockchain service not initialized');
    }
    
    try {
      const balance = await this.provider.getBalance(address);
      const formattedBalance = ethers.utils.formatEther(balance);
      
      return formattedBalance;
    } catch (error) {
      console.error('BlockchainService: Failed to get account balance', error);
      throw error;
    }
  }
  
  // Get NFT metadata
  async getNFTMetadata(uri: string): Promise<NFTMetadata> {
    try {
      // Handle IPFS URIs
      let metadataUrl = uri;
      if (uri.startsWith('ipfs://')) {
        metadataUrl = `https://ipfs.io/ipfs/${uri.substring(7)}`;
      }
      
      // Fetch metadata
      const response = await fetch(metadataUrl);
      const metadata: NFTMetadata = await response.json();
      
      // Handle IPFS image URLs
      if (metadata.image && metadata.image.startsWith('ipfs://')) {
        metadata.image = `https://ipfs.io/ipfs/${metadata.image.substring(7)}`;
      }
      
      return metadata;
    } catch (error) {
      console.error('BlockchainService: Failed to fetch NFT metadata', error);
      throw error;
    }
  }
  
  // Get NFT information
  async getNFTInfo(contractAddress: string, tokenId: string): Promise<NFTInfo> {
    if (!this.provider) {
      throw new Error('Blockchain service not initialized');
    }
    
    try {
      // In a real implementation, this would interact with an NFT contract
      // For now, we'll return mock data
      
      const mockUri = `https://api.example.com/nft/${contractAddress}/${tokenId}.json`;
      const mockMetadata: NFTMetadata = {
        name: `Holographic Product #${tokenId}`,
        description: 'A unique holographic product represented as an NFT',
        image: 'https://example.com/nft-image.png',
        attributes: [
          { trait_type: 'Category', value: 'Electronics' },
          { trait_type: 'Rarity', value: 'Rare' },
          { trait_type: 'Edition', value: 'Limited' }
        ]
      };
      
      return {
        tokenId,
        contractAddress,
        owner: '0x0000000000000000000000000000000000000000',
        metadata: mockMetadata,
        uri: mockUri,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error('BlockchainService: Failed to get NFT info', error);
      throw error;
    }
  }
  
  // Mint NFT
  async mintNFT(metadata: NFTMetadata): Promise<string> {
    if (!this.signer) {
      throw new Error('Wallet not connected');
    }
    
    try {
      // In a real implementation, this would:
      // 1. Upload metadata to IPFS
      // 2. Deploy or interact with NFT contract
      // 3. Mint the NFT
      // 4. Return transaction hash
      
      console.log('BlockchainService: Minting NFT with metadata', metadata);
      
      // Simulate minting process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Return mock transaction hash
      return `0x${Math.random().toString(16).substring(2, 64)}`;
    } catch (error) {
      console.error('BlockchainService: Failed to mint NFT', error);
      throw error;
    }
  }
  
  // Transfer NFT
  async transferNFT(contractAddress: string, tokenId: string, toAddress: string): Promise<string> {
    if (!this.signer) {
      throw new Error('Wallet not connected');
    }
    
    try {
      // In a real implementation, this would:
      // 1. Interact with NFT contract
      // 2. Call transferFrom or safeTransferFrom
      // 3. Return transaction hash
      
      console.log(`BlockchainService: Transferring NFT ${tokenId} to ${toAddress}`);
      
      // Simulate transfer process
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Return mock transaction hash
      return `0x${Math.random().toString(16).substring(2, 64)}`;
    } catch (error) {
      console.error('BlockchainService: Failed to transfer NFT', error);
      throw error;
    }
  }
  
  // Get smart contract info
  async getSmartContractInfo(address: string): Promise<SmartContractInfo> {
    if (!this.provider) {
      throw new Error('Blockchain service not initialized');
    }
    
    try {
      // In a real implementation, this would:
      // 1. Fetch contract ABI (if verified)
      // 2. Query contract for name, symbol, totalSupply
      // 3. Get deployment information
      
      console.log(`BlockchainService: Getting contract info for ${address}`);
      
      // Return mock contract info
      return {
        address,
        abi: [], // In a real implementation, this would be the actual ABI
        name: 'HolographicNFT',
        symbol: 'HLG',
        totalSupply: 10000,
        deployedBlock: 12345678
      };
    } catch (error) {
      console.error('BlockchainService: Failed to get contract info', error);
      throw error;
    }
  }
  
  // Execute smart contract function
  async executeContractFunction(
    contractAddress: string, 
    abi: any[], 
    functionName: string, 
    params: any[] = []
  ): Promise<any> {
    if (!this.signer) {
      throw new Error('Wallet not connected');
    }
    
    try {
      // Create contract instance
      const contract = new Contract(contractAddress, abi, this.signer);
      
      // Execute function
      const result = await contract[functionName](...params);
      
      console.log(`BlockchainService: Executed ${functionName} with result:`, result);
      
      return result;
    } catch (error) {
      console.error('BlockchainService: Failed to execute contract function', error);
      throw error;
    }
  }
  
  // Listen to contract events
  async listenToContractEvents(
    contractAddress: string, 
    abi: any[], 
    eventName: string, 
    callback: (event: any) => void
  ): Promise<void> {
    if (!this.provider) {
      throw new Error('Blockchain service not initialized');
    }
    
    try {
      // Create contract instance
      const contract = new Contract(contractAddress, abi, this.provider);
      
      // Listen to events
      contract.on(eventName, (...args) => {
        const event = args[args.length - 1]; // Last argument is the event object
        callback(event);
      });
      
      console.log(`BlockchainService: Listening to ${eventName} events on ${contractAddress}`);
    } catch (error) {
      console.error('BlockchainService: Failed to listen to contract events', error);
      throw error;
    }
  }
  
  // Get transaction receipt
  async getTransactionReceipt(txHash: string): Promise<any> {
    if (!this.provider) {
      throw new Error('Blockchain service not initialized');
    }
    
    try {
      const receipt = await this.provider.getTransactionReceipt(txHash);
      return receipt;
    } catch (error) {
      console.error('BlockchainService: Failed to get transaction receipt', error);
      throw error;
    }
  }
  
  // Check if connected
  isConnectedToBlockchain(): boolean {
    return this.isConnected;
  }
  
  // Get current account
  async getCurrentAccount(): Promise<string | null> {
    if (!this.signer) {
      return null;
    }
    
    try {
      const address = await this.signer.getAddress();
      return address;
    } catch (error) {
      console.error('BlockchainService: Failed to get current account', error);
      return null;
    }
  }
  
  // Get network config
  getNetworkConfigInfo(): BlockchainConfig | null {
    return this.config;
  }
  
  // Clean up
  destroy(): void {
    this.provider = null;
    this.signer = null;
    this.web3 = null;
    this.config = null;
    this.isConnected = false;
    
    console.log('BlockchainService: Service destroyed');
  }
}

// Export singleton instance
const blockchainService = new BlockchainService();
export default blockchainService;