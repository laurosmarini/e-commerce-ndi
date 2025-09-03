// Smart contract integration service
import { ethers, Contract, providers, Signer } from 'ethers';
import blockchainService from './BlockchainService';

// Smart contract ABI (simplified for demo)
const SMART_CONTRACT_ABI = [
  // ERC721 functions
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function safeTransferFrom(address from, address to, uint256 tokenId)",
  "function approve(address to, uint256 tokenId)",
  "function getApproved(uint256 tokenId) view returns (address)",
  
  // Custom functions
  "function mint(address to, string uri) returns (uint256)",
  "function burn(uint256 tokenId)",
  "function setTokenURI(uint256 tokenId, string uri)",
  "function pause()",
  "function unpause()",
  "function isPaused() view returns (bool)",
  
  // Events
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId)",
  "event Mint(address indexed to, uint256 indexed tokenId, string uri)",
  "event Burn(uint256 indexed tokenId)"
];

// Smart contract event types
export type SmartContractEventType = 
  | 'Transfer'
  | 'Approval'
  | 'Mint'
  | 'Burn';

// Smart contract event
export interface SmartContractEvent {
  type: SmartContractEventType;
  from?: string;
  to?: string;
  tokenId: string;
  uri?: string;
  timestamp: number;
  transactionHash: string;
  blockNumber: number;
}

// Smart contract integration service
class SmartContractIntegrationService {
  private contract: Contract | null = null;
  private provider: providers.Provider | null = null;
  private signer: Signer | null = null;
  private contractAddress: string | null = null;
  private eventListeners: Map<SmartContractEventType, ((event: SmartContractEvent) => void)[]> = new Map();
  
  // Initialize smart contract integration
  async initialize(contractAddress: string): Promise<void> {
    try {
      // Get provider and signer from blockchain service
      this.provider = blockchainService.getProvider();
      this.signer = blockchainService.getSigner();
      
      if (!this.provider) {
        throw new Error('Blockchain provider not available');
      }
      
      // Set contract address
      this.contractAddress = contractAddress;
      
      // Create contract instance
      this.contract = new Contract(
        contractAddress,
        SMART_CONTRACT_ABI,
        this.signer || this.provider
      );
      
      console.log(`SmartContractIntegrationService: Initialized contract at ${contractAddress}`);
      
      // Subscribe to contract events
      this.subscribeToContractEvents();
      
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to initialize', error);
      throw error;
    }
  }
  
  // Subscribe to contract events
  private subscribeToContractEvents(): void {
    if (!this.contract) return;
    
    // Transfer events
    this.contract.on('Transfer', (from: string, to: string, tokenId: ethers.BigNumber, event: any) => {
      this.emitEvent({
        type: 'Transfer',
        from,
        to,
        tokenId: tokenId.toString(),
        timestamp: Date.now(),
        transactionHash: event.transactionHash,
        blockNumber: event.blockNumber
      });
    });
    
    // Approval events
    this.contract.on('Approval', (owner: string, approved: string, tokenId: ethers.BigNumber, event: any) => {
      this.emitEvent({
        type: 'Approval',
        from: owner,
        to: approved,
        tokenId: tokenId.toString(),
        timestamp: Date.now(),
        transactionHash: event.transactionHash,
        blockNumber: event.blockNumber
      });
    });
    
    // Mint events
    this.contract.on('Mint', (to: string, tokenId: ethers.BigNumber, uri: string, event: any) => {
      this.emitEvent({
        type: 'Mint',
        to,
        tokenId: tokenId.toString(),
        uri,
        timestamp: Date.now(),
        transactionHash: event.transactionHash,
        blockNumber: event.blockNumber
      });
    });
    
    // Burn events
    this.contract.on('Burn', (tokenId: ethers.BigNumber, event: any) => {
      this.emitEvent({
        type: 'Burn',
        tokenId: tokenId.toString(),
        timestamp: Date.now(),
        transactionHash: event.transactionHash,
        blockNumber: event.blockNumber
      });
    });
    
    console.log('SmartContractIntegrationService: Subscribed to contract events');
  }
  
  // Get contract name
  async getName(): Promise<string> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }
    
    try {
      const name = await this.contract.name();
      return name;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to get contract name', error);
      throw error;
    }
  }
  
  // Get contract symbol
  async getSymbol(): Promise<string> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }
    
    try {
      const symbol = await this.contract.symbol();
      return symbol;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to get contract symbol', error);
      throw error;
    }
  }
  
  // Get total supply
  async getTotalSupply(): Promise<number> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }
    
    try {
      const totalSupply = await this.contract.totalSupply();
      return totalSupply.toNumber();
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to get total supply', error);
      throw error;
    }
  }
  
  // Get balance of address
  async getBalanceOf(address: string): Promise<number> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }
    
    try {
      const balance = await this.contract.balanceOf(address);
      return balance.toNumber();
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to get balance', error);
      throw error;
    }
  }
  
  // Get owner of token
  async getOwnerOf(tokenId: string): Promise<string> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }
    
    try {
      const owner = await this.contract.ownerOf(tokenId);
      return owner;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to get token owner', error);
      throw error;
    }
  }
  
  // Get token URI
  async getTokenURI(tokenId: string): Promise<string> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }
    
    try {
      const uri = await this.contract.tokenURI(tokenId);
      return uri;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to get token URI', error);
      throw error;
    }
  }
  
  // Mint new token
  async mint(to: string, uri: string): Promise<string> {
    if (!this.contract || !this.signer) {
      throw new Error('Contract not initialized or wallet not connected');
    }
    
    try {
      // Mint token
      const transaction = await this.contract.mint(to, uri);
      
      // Wait for confirmation
      const receipt = await transaction.wait();
      
      console.log(`SmartContractIntegrationService: Minted token to ${to}`);
      
      return receipt.transactionHash;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to mint token', error);
      throw error;
    }
  }
  
  // Transfer token
  async transfer(from: string, to: string, tokenId: string): Promise<string> {
    if (!this.contract || !this.signer) {
      throw new Error('Contract not initialized or wallet not connected');
    }
    
    try {
      // Transfer token
      const transaction = await this.contract.safeTransferFrom(from, to, tokenId);
      
      // Wait for confirmation
      const receipt = await transaction.wait();
      
      console.log(`SmartContractIntegrationService: Transferred token ${tokenId} from ${from} to ${to}`);
      
      return receipt.transactionHash;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to transfer token', error);
      throw error;
    }
  }
  
  // Burn token
  async burn(tokenId: string): Promise<string> {
    if (!this.contract || !this.signer) {
      throw new Error('Contract not initialized or wallet not connected');
    }
    
    try {
      // Burn token
      const transaction = await this.contract.burn(tokenId);
      
      // Wait for confirmation
      const receipt = await transaction.wait();
      
      console.log(`SmartContractIntegrationService: Burned token ${tokenId}`);
      
      return receipt.transactionHash;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to burn token', error);
      throw error;
    }
  }
  
  // Approve address for token
  async approve(approved: string, tokenId: string): Promise<string> {
    if (!this.contract || !this.signer) {
      throw new Error('Contract not initialized or wallet not connected');
    }
    
    try {
      // Approve address
      const transaction = await this.contract.approve(approved, tokenId);
      
      // Wait for confirmation
      const receipt = await transaction.wait();
      
      console.log(`SmartContractIntegrationService: Approved ${approved} for token ${tokenId}`);
      
      return receipt.transactionHash;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to approve address', error);
      throw error;
    }
  }
  
  // Get approved address for token
  async getApproved(tokenId: string): Promise<string> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }
    
    try {
      const approved = await this.contract.getApproved(tokenId);
      return approved;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to get approved address', error);
      throw error;
    }
  }
  
  // Pause contract
  async pause(): Promise<string> {
    if (!this.contract || !this.signer) {
      throw new Error('Contract not initialized or wallet not connected');
    }
    
    try {
      // Pause contract
      const transaction = await this.contract.pause();
      
      // Wait for confirmation
      const receipt = await transaction.wait();
      
      console.log('SmartContractIntegrationService: Paused contract');
      
      return receipt.transactionHash;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to pause contract', error);
      throw error;
    }
  }
  
  // Unpause contract
  async unpause(): Promise<string> {
    if (!this.contract || !this.signer) {
      throw new Error('Contract not initialized or wallet not connected');
    }
    
    try {
      // Unpause contract
      const transaction = await this.contract.unpause();
      
      // Wait for confirmation
      const receipt = await transaction.wait();
      
      console.log('SmartContractIntegrationService: Unpaused contract');
      
      return receipt.transactionHash;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to unpause contract', error);
      throw error;
    }
  }
  
  // Check if contract is paused
  async isPaused(): Promise<boolean> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }
    
    try {
      const paused = await this.contract.isPaused();
      return paused;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to check pause status', error);
      throw error;
    }
  }
  
  // Get contract events
  async getContractEvents(
    eventType: SmartContractEventType,
    limit: number = 10
  ): Promise<SmartContractEvent[]> {
    if (!this.contract || !this.provider) {
      throw new Error('Contract not initialized or provider not available');
    }
    
    try {
      // Get current block number
      const currentBlock = await this.provider.getBlockNumber();
      
      // Calculate start block (last 1000 blocks)
      const startBlock = Math.max(0, currentBlock - 1000);
      
      // Get events
      const filter = this.contract.filters[eventType]();
      const events = await this.contract.queryFilter(filter, startBlock, currentBlock);
      
      // Format events
      const formattedEvents: SmartContractEvent[] = events
        .slice(-limit) // Get last N events
        .map((event: any) => ({
          type: eventType,
          from: event.args.from,
          to: event.args.to,
          tokenId: event.args.tokenId?.toString(),
          uri: event.args.uri,
          timestamp: event.args.timestamp?.toNumber() || Date.now(),
          transactionHash: event.transactionHash,
          blockNumber: event.blockNumber
        }))
        .reverse(); // Newest first
      
      return formattedEvents;
    } catch (error) {
      console.error('SmartContractIntegrationService: Failed to get contract events', error);
      throw error;
    }
  }
  
  // Subscribe to contract events
  subscribe(eventType: SmartContractEventType, callback: (event: SmartContractEvent) => void): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, []);
    }
    
    this.eventListeners.get(eventType)?.push(callback);
  }
  
  // Unsubscribe from contract events
  unsubscribe(eventType: SmartContractEventType, callback: (event: SmartContractEvent) => void): void {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }
  
  // Emit event to listeners
  private emitEvent(event: SmartContractEvent): void {
    const listeners = this.eventListeners.get(event.type);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(event);
        } catch (error) {
          console.error('SmartContractIntegrationService: Error in event callback', error);
        }
      });
    }
  }
  
  // Check if initialized
  isInitialized(): boolean {
    return this.contract !== null;
  }
  
  // Get contract address
  getContractAddress(): string | null {
    return this.contractAddress;
  }
  
  // Clean up
  destroy(): void {
    // Remove event listeners
    if (this.contract) {
      this.contract.removeAllListeners();
    }
    
    // Clear event listeners
    this.eventListeners.clear();
    
    // Clear references
    this.contract = null;
    this.provider = null;
    this.signer = null;
    this.contractAddress = null;
    
    console.log('SmartContractIntegrationService: Service destroyed');
  }
}

// Export singleton instance
const smartContractIntegrationService = new SmartContractIntegrationService();
export default smartContractIntegrationService;