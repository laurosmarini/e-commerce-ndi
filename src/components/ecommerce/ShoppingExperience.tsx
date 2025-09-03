import React, { useState, useEffect } from 'react';
import productManagementService, { Product } from './ProductManagementService';
import shoppingCartService, { CartItem } from './ShoppingCartService';
import recommendationEngine from '../ai/RecommendationEngine';
import realTimeInferenceService from '../ai/RealTimeInferenceService';

// Mock user for demo
const mockUser = {
  id: 'user_123',
  preferences: [0.8, 0.6, 0.9, 0.4, 0.7, 0.5, 0.3, 0.8, 0.6, 0.9],
  history: []
};

// Mock products for demo
const mockProducts: Product[] = [
  {
    id: 'prod_1',
    name: 'Holographic Headphones',
    description: 'Immersive 3D audio experience with holographic visualization',
    price: 299.99,
    currency: 'USD',
    category: 'electronics',
    tags: ['audio', 'holographic', 'wireless'],
    images: ['/images/headphones.jpg'],
    modelUrl: '/models/headphones.glb',
    dimensions: { width: 0.2, height: 0.15, depth: 0.05 },
    materials: ['plastic', 'metal'],
    variants: [
      { id: 'var_1_1', name: 'Black', price: 299.99, sku: 'HP-BLK-001', stock: 50, attributes: { color: 'black' } },
      { id: 'var_1_2', name: 'White', price: 299.99, sku: 'HP-WHT-001', stock: 30, attributes: { color: 'white' } }
    ],
    metadata: { createdAt: Date.now(), updatedAt: Date.now(), version: 1 }
  },
  {
    id: 'prod_2',
    name: 'AR Smart Glasses',
    description: 'Augmented reality glasses with gesture control',
    price: 899.99,
    currency: 'USD',
    category: 'electronics',
    tags: ['ar', 'glasses', 'wearable'],
    images: ['/images/glasses.jpg'],
    modelUrl: '/models/glasses.glb',
    dimensions: { width: 0.15, height: 0.05, depth: 0.03 },
    materials: ['plastic', 'glass'],
    variants: [
      { id: 'var_2_1', name: 'Silver', price: 899.99, sku: 'SG-SLV-001', stock: 20, attributes: { color: 'silver' } }
    ],
    metadata: { createdAt: Date.now(), updatedAt: Date.now(), version: 1 }
  },
  {
    id: 'prod_3',
    name: 'Holographic Display',
    description: '3D holographic display for immersive presentations',
    price: 1299.99,
    currency: 'USD',
    category: 'electronics',
    tags: ['display', 'holographic', '3d'],
    images: ['/images/display.jpg'],
    modelUrl: '/models/display.glb',
    dimensions: { width: 0.8, height: 0.5, depth: 0.1 },
    materials: ['metal', 'glass'],
    variants: [
      { id: 'var_3_1', name: 'Standard', price: 1299.99, sku: 'HD-STD-001', stock: 10, attributes: { size: 'standard' } },
      { id: 'var_3_2', name: 'Premium', price: 1599.99, sku: 'HD-PRM-001', stock: 5, attributes: { size: 'premium' } }
    ],
    metadata: { createdAt: Date.now(), updatedAt: Date.now(), version: 1 }
  }
];

// Shopping experience props
interface ShoppingExperienceProps {
  onProductSelect?: (product: Product) => void;
  onCartUpdate?: (itemCount: number) => void;
}

const ShoppingExperience: React.FC<ShoppingExperienceProps> = ({ 
  onProductSelect,
  onCartUpdate
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [itemCount, setItemCount] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Initialize
  useEffect(() => {
    // Set mock products
    mockProducts.forEach(product => {
      productManagementService.addProduct(product);
    });
    
    setProducts(productManagementService.getProducts());
    
    // Set user for recommendation engine
    realTimeInferenceService.setUser(mockUser);
    realTimeInferenceService.setProducts(mockProducts);
    
    // Load cart
    const items = shoppingCartService.getItems(mockUser.id);
    setCartItems(items);
    setItemCount(shoppingCartService.getItemCount(mockUser.id));
    
    // Load recommendations
    loadRecommendations();
  }, []);
  
  // Notify parent of cart updates
  useEffect(() => {
    if (onCartUpdate) {
      onCartUpdate(itemCount);
    }
  }, [itemCount, onCartUpdate]);
  
  // Load recommendations
  const loadRecommendations = async () => {
    try {
      const recs = await recommendationEngine.getHybridRecommendations(mockUser, mockProducts, 3);
      setRecommendations(recs);
    } catch (error) {
      console.error('Failed to load recommendations:', error);
    }
  };
  
  // Handle product selection
  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    realTimeInferenceService.trackProductView(product.id);
    
    if (onProductSelect) {
      onProductSelect(product);
    }
  };
  
  // Handle add to cart
  const handleAddToCart = (productId: string, variantId?: string) => {
    try {
      shoppingCartService.addItem(mockUser.id, productId, 1, variantId);
      const items = shoppingCartService.getItems(mockUser.id);
      setCartItems(items);
      const count = shoppingCartService.getItemCount(mockUser.id);
      setItemCount(count);
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  };
  
  // Handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setProducts(productManagementService.getProducts());
    } else {
      const results = productManagementService.searchProducts(query);
      setProducts(results);
    }
  };
  
  // Filter products by search query
  const filteredProducts = searchQuery 
    ? products.filter(product => 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : products;
  
  return (
    <div style={{ 
      padding: '20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* Header */}
      <div style={{ 
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px'
      }}>
        <h1 style={{ 
          color: '#00F3FF',
          margin: 0
        }}>
          Holographic Store
        </h1>
        
        <div style={{ 
          display: 'flex',
          alignItems: 'center',
          gap: '20px'
        }}>
          {/* Search */}
          <div>
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              style={{
                padding: '8px 15px',
                borderRadius: '20px',
                border: '1px solid #ddd',
                outline: 'none'
              }}
            />
          </div>
          
          {/* Cart */}
          <div style={{ 
            position: 'relative',
            cursor: 'pointer'
          }}>
            <div style={{ 
              width: '40px',
              height: '40px',
              backgroundColor: '#00F3FF',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              🛒
            </div>
            {itemCount > 0 && (
              <div style={{
                position: 'absolute',
                top: '-5px',
                right: '-5px',
                backgroundColor: '#ff4d4d',
                color: 'white',
                borderRadius: '50%',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px'
              }}>
                {itemCount}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div style={{ 
          marginBottom: '30px'
        }}>
          <h2 style={{ 
            color: '#00F3FF',
            marginBottom: '15px'
          }}>
            Recommended for You
          </h2>
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '20px'
          }}>
            {recommendations.map(rec => {
              const product = mockProducts.find(p => p.id === rec.productId);
              if (!product) return null;
              
              return (
                <div
                  key={product.id}
                  onClick={() => handleProductSelect(product)}
                  style={{
                    border: '1px solid rgba(0, 243, 255, 0.3)',
                    borderRadius: '8px',
                    padding: '15px',
                    cursor: 'pointer',
                    backgroundColor: 'rgba(0, 243, 255, 0.05)',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 243, 255, 0.1)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 243, 255, 0.05)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div style={{
                    width: '100%',
                    height: '150px',
                    backgroundColor: '#00F3FF',
                    borderRadius: '4px',
                    marginBottom: '10px'
                  }} />
                  <h3 style={{ 
                    margin: '0 0 8px 0',
                    fontSize: '16px'
                  }}>
                    {product.name}
                  </h3>
                  <p style={{ 
                    color: '#666',
                    fontSize: '14px',
                    margin: '0 0 10px 0',
                    height: '40px',
                    overflow: 'hidden'
                  }}>
                    {product.description.substring(0, 60)}...
                  </p>
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ 
                      fontWeight: 'bold',
                      color: '#00F3FF'
                    }}>
                      ${product.price.toFixed(2)}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product.id);
                      }}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#00F3FF',
                        color: '#000',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      {/* Product grid */}
      <div>
        <h2 style={{ 
          color: '#00F3FF',
          marginBottom: '15px'
        }}>
          Products
        </h2>
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '20px'
        }}>
          {filteredProducts.map(product => (
            <div
              key={product.id}
              onClick={() => handleProductSelect(product)}
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '15px',
                cursor: 'pointer',
                backgroundColor: '#fff',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                width: '100%',
                height: '150px',
                backgroundColor: '#00F3FF',
                borderRadius: '4px',
                marginBottom: '10px'
              }} />
              <h3 style={{ 
                margin: '0 0 8px 0',
                fontSize: '16px'
              }}>
                {product.name}
              </h3>
              <p style={{ 
                color: '#666',
                fontSize: '14px',
                margin: '0 0 10px 0',
                height: '40px',
                overflow: 'hidden'
              }}>
                {product.description.substring(0, 60)}...
              </p>
              <div style={{ 
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ 
                  fontWeight: 'bold',
                  color: '#00F3FF'
                }}>
                  ${product.price.toFixed(2)}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddToCart(product.id);
                  }}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#00F3FF',
                    color: '#000',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Product detail view */}
      {selectedProduct && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '400px',
          height: '100vh',
          backgroundColor: '#fff',
          boxShadow: '-2px 0 10px rgba(0, 0, 0, 0.1)',
          padding: '20px',
          overflowY: 'auto',
          zIndex: 1000
        }}>
          <div style={{ 
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h2 style={{ 
              margin: 0,
              color: '#00F3FF'
            }}>
              {selectedProduct.name}
            </h2>
            <button
              onClick={() => setSelectedProduct(null)}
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
          
          <div style={{
            width: '100%',
            height: '200px',
            backgroundColor: '#00F3FF',
            borderRadius: '8px',
            marginBottom: '20px'
          }} />
          
          <p style={{ 
            color: '#666',
            lineHeight: '1.6',
            marginBottom: '20px'
          }}>
            {selectedProduct.description}
          </p>
          
          <div style={{ 
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <span style={{ 
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#00F3FF'
            }}>
              ${selectedProduct.price.toFixed(2)} {selectedProduct.currency}
            </span>
            <button
              onClick={() => handleAddToCart(selectedProduct.id)}
              style={{
                padding: '12px 24px',
                backgroundColor: '#00F3FF',
                color: '#000',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '16px'
              }}
            >
              Add to Cart
            </button>
          </div>
          
          {/* Variants */}
          {selectedProduct.variants.length > 0 && (
            <div style={{ 
              marginBottom: '20px'
            }}>
              <h3 style={{ 
                margin: '0 0 10px 0',
                color: '#333'
              }}>
                Variants
              </h3>
              <div style={{ 
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap'
              }}>
                {selectedProduct.variants.map(variant => (
                  <button
                    key={variant.id}
                    onClick={() => handleAddToCart(selectedProduct.id, variant.id)}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#f0f0f0',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    {variant.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {/* Tags */}
          <div style={{ 
            marginBottom: '20px'
          }}>
            <h3 style={{ 
              margin: '0 0 10px 0',
              color: '#333'
            }}>
              Tags
            </h3>
            <div style={{ 
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap'
            }}>
              {selectedProduct.tags.map(tag => (
                <span
                  key={tag}
                  style={{
                    padding: '4px 10px',
                    backgroundColor: 'rgba(0, 243, 255, 0.1)',
                    color: '#00F3FF',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShoppingExperience;