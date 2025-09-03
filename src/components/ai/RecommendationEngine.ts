// Recommendation engine service
import * as tf from '@tensorflow/tfjs';

// Product interface
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  features: number[]; // Numerical features for ML model
  tags: string[]; // Categorical tags
}

// User interface
export interface User {
  id: string;
  preferences: number[]; // User preferences vector
  history: string[]; // Product IDs in user history
}

// Recommendation interface
export interface Recommendation {
  productId: string;
  score: number; // Recommendation score (0-1)
  reason: string; // Reason for recommendation
}

// Recommendation engine service
class RecommendationEngine {
  private model: tf.LayersModel | null = null;
  private isModelLoaded = false;
  
  constructor() {
    // Initialize model
    this.initializeModel();
  }
  
  // Initialize the TensorFlow.js model
  private async initializeModel(): Promise<void> {
    try {
      // In a real implementation, this would load a pre-trained model
      // For now, we'll create a simple model for demonstration
      this.model = this.createModel();
      this.isModelLoaded = true;
      console.log('Recommendation model initialized');
    } catch (error) {
      console.error('Failed to initialize recommendation model:', error);
    }
  }
  
  // Create a simple recommendation model
  private createModel(): tf.LayersModel {
    // This is a simplified model for demonstration purposes
    // A real implementation would use a more complex architecture
    
    const model = tf.sequential();
    
    // Input layer for user preferences (10 features)
    model.add(tf.layers.dense({
      units: 64,
      activation: 'relu',
      inputShape: [10]
    }));
    
    // Hidden layers
    model.add(tf.layers.dense({
      units: 32,
      activation: 'relu'
    }));
    
    model.add(tf.layers.dense({
      units: 16,
      activation: 'relu'
    }));
    
    // Output layer for product scores
    model.add(tf.layers.dense({
      units: 1,
      activation: 'sigmoid'
    }));
    
    // Compile model
    model.compile({
      optimizer: 'adam',
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    });
    
    return model;
  }
  
  // Get collaborative filtering recommendations
  async getCollaborativeRecommendations(
    user: User,
    products: Product[],
    limit: number = 10
  ): Promise<Recommendation[]> {
    if (!this.isModelLoaded || !this.model) {
      throw new Error('Model not loaded');
    }
    
    // In a real implementation, this would use collaborative filtering
    // For now, we'll simulate with random scores
    const recommendations: Recommendation[] = products.map(product => ({
      productId: product.id,
      score: Math.random(),
      reason: 'Collaborative filtering'
    }));
    
    // Sort by score and limit results
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
  
  // Get content-based recommendations
  async getContentBasedRecommendations(
    user: User,
    products: Product[],
    limit: number = 10
  ): Promise<Recommendation[]> {
    // Calculate similarity between user preferences and product features
    const recommendations: Recommendation[] = products.map(product => {
      // Calculate cosine similarity
      const similarity = this.cosineSimilarity(user.preferences, product.features);
      
      return {
        productId: product.id,
        score: similarity,
        reason: 'Content-based filtering'
      };
    });
    
    // Sort by score and limit results
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
  
  // Get hybrid recommendations (combining collaborative and content-based)
  async getHybridRecommendations(
    user: User,
    products: Product[],
    limit: number = 10
  ): Promise<Recommendation[]> {
    // Get both types of recommendations
    const collaborative = await this.getCollaborativeRecommendations(user, products, limit * 2);
    const contentBased = await this.getContentBasedRecommendations(user, products, limit * 2);
    
    // Combine and weight the recommendations
    const combinedScores: { [key: string]: number } = {};
    
    // Weight collaborative filtering more heavily (0.6 vs 0.4)
    collaborative.forEach(rec => {
      combinedScores[rec.productId] = (combinedScores[rec.productId] || 0) + rec.score * 0.6;
    });
    
    contentBased.forEach(rec => {
      combinedScores[rec.productId] = (combinedScores[rec.productId] || 0) + rec.score * 0.4;
    });
    
    // Convert to recommendations array
    const recommendations: Recommendation[] = Object.keys(combinedScores).map(productId => ({
      productId,
      score: combinedScores[productId],
      reason: 'Hybrid recommendation'
    }));
    
    // Sort by score and limit results
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
  
  // Get real-time recommendations based on current session
  async getRealTimeRecommendations(
    user: User,
    products: Product[],
    currentProduct: string,
    limit: number = 5
  ): Promise<Recommendation[]> {
    // Find current product
    const product = products.find(p => p.id === currentProduct);
    
    if (!product) {
      return [];
    }
    
    // Filter products by same category for upselling
    const sameCategoryProducts = products.filter(p => 
      p.category === product.category && p.id !== currentProduct
    );
    
    // Get content-based recommendations from same category
    const recommendations = await this.getContentBasedRecommendations(
      user,
      sameCategoryProducts,
      limit
    );
    
    // Add upsell reason
    return recommendations.map(rec => ({
      ...rec,
      reason: 'Frequently bought together'
    }));
  }
  
  // Calculate cosine similarity between two vectors
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have the same length');
    }
    
    // Calculate dot product
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
    
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      magnitudeA += a[i] * a[i];
      magnitudeB += b[i] * b[i];
    }
    
    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);
    
    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
    }
    
    return dotProduct / (magnitudeA * magnitudeB);
  }
  
  // Train the model (in a real implementation)
  async trainModel(
    trainingData: { userFeatures: number[][], productFeatures: number[][], labels: number[] }[]
  ): Promise<void> {
    if (!this.model) {
      throw new Error('Model not initialized');
    }
    
    // Convert data to tensors
    const userFeatures = tf.tensor2d(trainingData.map(d => d.userFeatures).flat());
    const productFeatures = tf.tensor2d(trainingData.map(d => d.productFeatures).flat());
    const labels = tf.tensor1d(trainingData.map(d => d.labels).flat());
    
    // Train model
    await this.model.fit(userFeatures, labels, {
      epochs: 10,
      batchSize: 32,
      validationSplit: 0.2
    });
    
    // Clean up tensors
    userFeatures.dispose();
    productFeatures.dispose();
    labels.dispose();
  }
  
  // Check if model is loaded
  isReady(): boolean {
    return this.isModelLoaded;
  }
}

// Export singleton instance
const recommendationEngine = new RecommendationEngine();
export default recommendationEngine;