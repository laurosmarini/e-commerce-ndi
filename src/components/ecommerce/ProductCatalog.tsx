import React, { useState, useEffect } from 'react';
import { useCartStore } from '../../store/useCartStore';
import { useAIStore } from '../../store/useAIStore';
import ThreeScene from '../three/ThreeScene';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  modelUrl?: string;
  imageUrl?: string;
  tags: string[];
  rating: number;
  reviewCount: number;
}

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Holographic Smart Watch',
    description: 'Next-generation smartwatch with holographic display and gesture controls',
    price: 299.99,
    category: 'Electronics',
    modelUrl: '/models/smartwatch.glb',
    imageUrl: '/images/smartwatch.jpg',
    tags: ['smartwatch', 'holographic', 'gesture-control'],
    rating: 4.8,
    reviewCount: 124,
  },
  {
    id: '2',
    name: 'Quantum Gaming Headset',
    description: 'Immersive gaming headset with quantum audio processing',
    price: 199.99,
    category: 'Electronics',
    modelUrl: '/models/headset.glb',
    imageUrl: '/images/headset.jpg',
    tags: ['gaming', 'audio', 'quantum'],
    rating: 4.6,
    reviewCount: 89,
  },
  {
    id: '3',
    name: 'Neural Interface Glasses',
    description: 'AR glasses with neural interface for mind-controlled interactions',
    price: 599.99,
    category: 'Electronics',
    modelUrl: '/models/glasses.glb',
    imageUrl: '/images/glasses.jpg',
    tags: ['AR', 'neural', 'interface'],
    rating: 4.9,
    reviewCount: 67,
  },
  {
    id: '4',
    name: 'Holographic Projector',
    description: 'Portable holographic projector for immersive presentations',
    price: 399.99,
    category: 'Electronics',
    modelUrl: '/models/projector.glb',
    imageUrl: '/images/projector.jpg',
    tags: ['projector', 'holographic', 'portable'],
    rating: 4.7,
    reviewCount: 156,
  },
];

const ProductCatalog: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(mockProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  const { addItem } = useCartStore();
  const { addSearchQuery, trackDwellTime } = useAIStore();

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];

  useEffect(() => {
    let filtered = products;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    setFilteredProducts(filtered);
  }, [products, searchQuery, selectedCategory]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      addSearchQuery(query);
    }
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const handleAddToCart = (product: Product) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      modelUrl: product.modelUrl,
      imageUrl: product.imageUrl,
      category: product.category,
    });
  };

  const handleProductView = (productId: string) => {
    // Track dwell time when product is viewed
    const startTime = Date.now();
    return () => {
      const endTime = Date.now();
      const dwellTime = (endTime - startTime) / 1000; // Convert to seconds
      trackDwellTime(productId, dwellTime);
    };
  };

  return (
    <div className="product-catalog" style={{ padding: '20px', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '30px',
        padding: '20px',
        background: 'linear-gradient(135deg, #00F3FF 0%, #FF00E4 100%)',
        borderRadius: '15px',
        color: 'white'
      }}>
        <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 'bold' }}>
          Holographic Store
        </h1>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={{ fontSize: '1.2rem' }}>Welcome to the future of shopping</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={{ 
        display: 'flex', 
        gap: '20px', 
        marginBottom: '30px',
        flexWrap: 'wrap'
      }}>
        {/* Search Bar */}
        <div style={{ flex: 1, minWidth: '300px' }}>
          <input
            type="text"
            placeholder="Search products, categories, or tags..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '15px',
              fontSize: '16px',
              border: '2px solid #00F3FF',
              borderRadius: '10px',
              background: 'rgba(0, 243, 255, 0.1)',
              color: 'white',
              outline: 'none'
            }}
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{
            padding: '15px',
            fontSize: '16px',
            border: '2px solid #FF00E4',
            borderRadius: '10px',
            background: 'rgba(255, 0, 228, 0.1)',
            color: 'white',
            outline: 'none',
            minWidth: '150px'
          }}
        >
          {categories.map(category => (
            <option key={category} value={category}>
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Product Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '30px',
        padding: '20px 0'
      }}>
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            onMouseEnter={handleProductView(product.id)}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '20px',
              padding: '20px',
              border: '2px solid rgba(0, 243, 255, 0.3)',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px) scale(1.02)';
              e.currentTarget.style.borderColor = '#00F3FF';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.borderColor = 'rgba(0, 243, 255, 0.3)';
            }}
            onClick={() => handleProductClick(product)}
          >
            {/* Holographic Effect Overlay */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(45deg, transparent 30%, rgba(0, 243, 255, 0.1) 50%, transparent 70%)',
              animation: 'holographic-sweep 3s infinite',
              pointerEvents: 'none'
            }} />

            {/* Product Image/3D Preview */}
            <div style={{
              height: '200px',
              background: 'linear-gradient(135deg, #00F3FF20, #FF00E420)',
              borderRadius: '15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
              position: 'relative'
            }}>
              {product.modelUrl ? (
                <div style={{ fontSize: '3rem' }}>🎮</div> // Placeholder for 3D model
              ) : (
                <div style={{ fontSize: '3rem' }}>📱</div> // Placeholder for image
              )}
              <div style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: 'rgba(0, 243, 255, 0.8)',
                color: 'white',
                padding: '5px 10px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                3D View
              </div>
            </div>

            {/* Product Info */}
            <h3 style={{
              margin: '0 0 10px 0',
              fontSize: '1.5rem',
              color: 'white',
              fontWeight: 'bold'
            }}>
              {product.name}
            </h3>

            <p style={{
              margin: '0 0 15px 0',
              color: 'rgba(255, 255, 255, 0.8)',
              fontSize: '14px',
              lineHeight: '1.4'
            }}>
              {product.description}
            </p>

            {/* Rating */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '15px'
            }}>
              <div style={{ display: 'flex', gap: '2px' }}>
                {[...Array(5)].map((_, i) => (
                  <span key={i} style={{ color: i < Math.floor(product.rating) ? '#FFD700' : '#666' }}>
                    ★
                  </span>
                ))}
              </div>
              <span style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '14px' }}>
                ({product.reviewCount} reviews)
              </span>
            </div>

            {/* Price and Action */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{
                fontSize: '1.8rem',
                fontWeight: 'bold',
                color: '#00FFA3'
              }}>
                ${product.price}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddToCart(product);
                }}
                style={{
                  background: 'linear-gradient(135deg, #00F3FF, #FF00E4)',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '25px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                Add to Cart
              </button>
            </div>

            {/* Tags */}
            <div style={{
              display: 'flex',
              gap: '8px',
              marginTop: '15px',
              flexWrap: 'wrap'
            }}>
              {product.tags.map(tag => (
                <span
                  key={tag}
                  style={{
                    background: 'rgba(255, 0, 228, 0.3)',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    border: '1px solid rgba(255, 0, 228, 0.5)'
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Product Modal */}
      {isProductModalOpen && selectedProduct && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '20px',
            padding: '30px',
            maxWidth: '800px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            backdropFilter: 'blur(20px)',
            border: '2px solid rgba(0, 243, 255, 0.5)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '20px'
            }}>
              <h2 style={{ color: 'white', margin: 0 }}>{selectedProduct.name}</h2>
              <button
                onClick={() => setIsProductModalOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  fontSize: '24px',
                  cursor: 'pointer',
                  padding: '5px'
                }}
              >
                ×
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '30px',
              marginBottom: '20px'
            }}>
              {/* 3D Viewer */}
              <div style={{
                height: '400px',
                background: 'rgba(0, 243, 255, 0.1)',
                borderRadius: '15px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid rgba(0, 243, 255, 0.3)'
              }}>
                <ThreeScene />
              </div>

              {/* Product Details */}
              <div>
                <p style={{ color: 'rgba(255, 255, 255, 0.9)', marginBottom: '20px' }}>
                  {selectedProduct.description}
                </p>
                
                <div style={{
                  fontSize: '2.5rem',
                  fontWeight: 'bold',
                  color: '#00FFA3',
                  marginBottom: '20px'
                }}>
                  ${selectedProduct.price}
                </div>

                <button
                  onClick={() => {
                    handleAddToCart(selectedProduct);
                    setIsProductModalOpen(false);
                  }}
                  style={{
                    background: 'linear-gradient(135deg, #00F3FF, #FF00E4)',
                    color: 'white',
                    border: 'none',
                    padding: '15px 30px',
                    borderRadius: '25px',
                    fontSize: '18px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    width: '100%',
                    marginBottom: '15px'
                  }}
                >
                  Add to Cart
                </button>

                <button
                  onClick={() => setIsProductModalOpen(false)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    border: '2px solid rgba(255, 255, 255, 0.3)',
                    padding: '15px 30px',
                    borderRadius: '25px',
                    fontSize: '18px',
                    cursor: 'pointer',
                    width: '100%'
                  }}
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Holographic Animation CSS */}
      <style>{`
        @keyframes holographic-sweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default ProductCatalog;
