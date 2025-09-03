import React, { useState, useEffect } from 'react';
import recommendationEngine, { Product, User, Recommendation } from './RecommendationEngine';
import useABTesting from '../../hooks/useABTesting'; // Import the A/B testing hook

// Recommendation UI props
interface RecommendationUIProps {
  user: User;
  products: Product[];
  currentProduct?: string;
  title?: string;
  limit?: number;
}

const RecommendationUI: React.FC<RecommendationUIProps> = ({
  user,
  products,
  currentProduct,
  title: defaultTitle = 'Recommended for You',
  limit = 5
}) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getVariant } = useABTesting(); // Use the A/B testing hook

  // A/B Test for the title
  const titleVariant = getVariant('recommendation-title-experiment');
  const title = titleVariant === 'B' ? 'You Might Also Like' : defaultTitle;
  
  // Load recommendations
  useEffect(() => {
    const loadRecommendations = async () => {
      try {
        setLoading(true);
        setError(null);
        
        let recs: Recommendation[];
        
        // Get the A/B test variant for the recommendation algorithm
        const algorithmVariant = getVariant('recommendation-algorithm-experiment');

        if (currentProduct) {
          // Real-time recommendations (not part of this A/B test)
          recs = await recommendationEngine.getRealTimeRecommendations(
            user,
            products,
            currentProduct,
            limit
          );
        } else {
          // General recommendations - A/B test different algorithms
          if (algorithmVariant === 'A') {
            recs = await recommendationEngine.getHybridRecommendations(
              user,
              products,
              limit
            );
          } else { // Variant B
            recs = await recommendationEngine.getContentBasedRecommendations(
              user,
              products,
              limit
            );
          }
        }
        
        setRecommendations(recs);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load recommendations');
        console.error('Recommendation error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    if (recommendationEngine.isReady()) {
      loadRecommendations();
    }
  }, [user, products, currentProduct, limit]);
  
  // Handle product click
  const handleProductClick = (productId: string) => {
    // In a real implementation, this would track the interaction
    console.log('Recommended product clicked:', productId);
    // Send custom Datadog metric for product clicks
    if (import.meta.env.VITE_DATADOG_CLIENT_TOKEN) {
      datadogRum.addAction('product_click', { productId });
    }
  };
  
  if (loading) {
    return (
      <div style={{ padding: '20px' }}>
        <h3>{title}</h3>
        <div>Loading recommendations...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div style={{ padding: '20px' }}>
        <h3>{title}</h3>
        <div>Error: {error}</div>
      </div>
    );
  }
  
  if (recommendations.length === 0) {
    return null;
  }
  
  return (
    <div style={{ 
      padding: '20px',
      backgroundColor: 'rgba(0, 0, 0, 0.1)',
      borderRadius: '8px',
      margin: '20px 0'
    }}>
      <h3 style={{ 
        margin: '0 0 15px 0',
        color: '#00F3FF'
      }}>
        {title}
      </h3>
      
      <div style={{ 
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
        gap: '15px'
      }}>
        {recommendations.map((rec) => {
          // Find product details
          const product = products.find(p => p.id === rec.productId);
          
          if (!product) return null;
          
          return (
            <div
              key={rec.productId}
              onClick={() => handleProductClick(rec.productId)}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '6px',
                padding: '10px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 243, 255, 0.2)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                width: '100%',
                height: '100px',
                backgroundColor: '#00F3FF',
                borderRadius: '4px',
                marginBottom: '8px'
              }} />
              
              <div style={{ 
                fontWeight: 'bold',
                marginBottom: '4px',
                fontSize: '14px'
              }}>
                {product.name}
              </div>
              
              <div style={{ 
                color: '#00FFA3',
                marginBottom: '4px',
                fontSize: '12px'
              }}>
                ${product.price.toFixed(2)}
              </div>
              
              <div style={{ 
                fontSize: '10px',
                color: '#ccc',
                marginBottom: '4px'
              }}>
                {rec.reason}
              </div>
              
              <div style={{ 
                fontSize: '10px',
                color: '#00F3FF'
              }}>
                Score: {(rec.score * 100).toFixed(1)}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecommendationUI;