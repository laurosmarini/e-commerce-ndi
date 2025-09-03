import React, { useState, useEffect } from 'react';
import productManagementService, { Product, ProductCategory } from './ProductManagementService';
import modelPipelineService, { ModelProcessingJob } from './ModelPipelineService';

// Admin dashboard props
interface AdminDashboardProps {
  onProductSelect?: (product: Product) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onProductSelect }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [jobs, setJobs] = useState<ModelProcessingJob[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    currency: 'USD',
    category: '',
    tags: [],
    images: [],
    dimensions: { width: 0, height: 0, depth: 0 },
    materials: [],
    variants: []
  });
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'models'>('products');
  
  // Load data on mount
  useEffect(() => {
    setProducts(productManagementService.getProducts());
    setCategories(productManagementService.getCategories());
    setJobs(Array.from(modelPipelineService.getJobsForProduct('')));
  }, []);
  
  // Handle product selection
  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    if (onProductSelect) {
      onProductSelect(product);
    }
  };
  
  // Handle product creation
  const handleCreateProduct = () => {
    if (!newProduct.name || !newProduct.price) {
      alert('Please fill in required fields');
      return;
    }
    
    const product: Product = {
      id: `prod_${Date.now()}`,
      name: newProduct.name || '',
      description: newProduct.description || '',
      price: newProduct.price || 0,
      currency: newProduct.currency || 'USD',
      category: newProduct.category || '',
      tags: newProduct.tags || [],
      images: newProduct.images || [],
      dimensions: newProduct.dimensions || { width: 0, height: 0, depth: 0 },
      materials: newProduct.materials || [],
      variants: newProduct.variants || [],
      metadata: {
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1
      }
    };
    
    productManagementService.addProduct(product);
    setProducts([...products, product]);
    setNewProduct({
      name: '',
      description: '',
      price: 0,
      currency: 'USD',
      category: '',
      tags: [],
      images: [],
      dimensions: { width: 0, height: 0, depth: 0 },
      materials: [],
      variants: []
    });
  };
  
  // Handle model upload
  const handleModelUpload = (productId: string, file: File) => {
    // In a real implementation, this would upload the file and submit a processing job
    console.log(`Uploading model for product ${productId}:`, file.name);
    
    // Submit processing job
    const job = modelPipelineService.submitJob(productId, `/uploads/${file.name}`, {
      format: 'glb',
      optimize: true,
      compressTextures: true,
      generateLOD: true,
      targetPlatform: 'web'
    });
    
    setJobs([...jobs, job]);
  };
  
  return (
    <div style={{ 
      padding: '20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1>Admin Dashboard</h1>
      
      {/* Navigation tabs */}
      <div style={{ 
        display: 'flex',
        borderBottom: '1px solid #ccc',
        marginBottom: '20px'
      }}>
        <button
          onClick={() => setActiveTab('products')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'products' ? '#00F3FF' : '#f0f0f0',
            border: 'none',
            cursor: 'pointer',
            marginRight: '5px'
          }}
        >
          Products
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'categories' ? '#00F3FF' : '#f0f0f0',
            border: 'none',
            cursor: 'pointer',
            marginRight: '5px'
          }}
        >
          Categories
        </button>
        <button
          onClick={() => setActiveTab('models')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'models' ? '#00F3FF' : '#f0f0f0',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          3D Models
        </button>
      </div>
      
      {/* Products tab */}
      {activeTab === 'products' && (
        <div>
          <h2>Products</h2>
          
          {/* Product list */}
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '20px',
            marginBottom: '30px'
          }}>
            {products.map(product => (
              <div
                key={product.id}
                onClick={() => handleProductSelect(product)}
                style={{
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '15px',
                  cursor: 'pointer',
                  backgroundColor: selectedProduct?.id === product.id ? '#e6f7ff' : '#fff'
                }}
              >
                <h3 style={{ margin: '0 0 10px 0' }}>{product.name}</h3>
                <p style={{ 
                  color: '#666',
                  fontSize: '14px',
                  margin: '0 0 10px 0'
                }}>
                  {product.description.substring(0, 100)}...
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
                    ${product.price.toFixed(2)} {product.currency}
                  </span>
                  <span style={{ 
                    fontSize: '12px',
                    color: '#999'
                  }}>
                    {product.category}
                  </span>
                </div>
              </div>
            ))}
          </div>
          
          {/* Add new product form */}
          <div style={{
            backgroundColor: '#f9f9f9',
            padding: '20px',
            borderRadius: '8px'
          }}>
            <h3>Add New Product</h3>
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '15px'
            }}>
              <div>
                <label>Name:</label>
                <input
                  type="text"
                  value={newProduct.name || ''}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    marginTop: '5px',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                />
              </div>
              <div>
                <label>Price:</label>
                <input
                  type="number"
                  value={newProduct.price || 0}
                  onChange={(e) => setNewProduct({...newProduct, price: parseFloat(e.target.value) || 0})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    marginTop: '5px',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                />
              </div>
              <div>
                <label>Category:</label>
                <select
                  value={newProduct.category || ''}
                  onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    marginTop: '5px',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                >
                  <option value="">Select category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label>Currency:</label>
                <select
                  value={newProduct.currency || 'USD'}
                  onChange={(e) => setNewProduct({...newProduct, currency: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    marginTop: '5px',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label>Description:</label>
                <textarea
                  value={newProduct.description || ''}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    marginTop: '5px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    minHeight: '80px'
                  }}
                />
              </div>
            </div>
            <button
              onClick={handleCreateProduct}
              style={{
                marginTop: '15px',
                padding: '10px 20px',
                backgroundColor: '#00F3FF',
                color: '#000',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Create Product
            </button>
          </div>
        </div>
      )}
      
      {/* Categories tab */}
      {activeTab === 'categories' && (
        <div>
          <h2>Categories</h2>
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '15px'
          }}>
            {categories.map(category => (
              <div
                key={category.id}
                style={{
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '15px',
                  backgroundColor: '#fff'
                }}
              >
                <h3 style={{ margin: '0 0 10px 0' }}>{category.name}</h3>
                <p style={{ 
                  color: '#666',
                  fontSize: '14px',
                  margin: '0 0 10px 0'
                }}>
                  {category.description}
                </p>
                <span style={{ 
                  fontSize: '12px',
                  color: '#999'
                }}>
                  {category.children.length} subcategories
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Models tab */}
      {activeTab === 'models' && (
        <div>
          <h2>3D Model Pipeline</h2>
          
          {/* Processing queue status */}
          <div style={{
            backgroundColor: '#f0f0f0',
            padding: '15px',
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            <h3>Processing Queue</h3>
            <div style={{ 
              display: 'flex',
              gap: '20px'
            }}>
              <div>Total: {jobs.length}</div>
              <div>Pending: {jobs.filter(j => j.status === 'pending').length}</div>
              <div>Processing: {jobs.filter(j => j.status === 'processing').length}</div>
              <div>Completed: {jobs.filter(j => j.status === 'completed').length}</div>
              <div>Failed: {jobs.filter(j => j.status === 'failed').length}</div>
            </div>
          </div>
          
          {/* Model jobs */}
          <div>
            <h3>Model Processing Jobs</h3>
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '10px'
            }}>
              {jobs.map(job => (
                <div
                  key={job.id}
                  style={{
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    padding: '15px',
                    backgroundColor: '#fff'
                  }}
                >
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '10px'
                  }}>
                    <h4 style={{ margin: 0 }}>Job: {job.id.substring(0, 8)}...</h4>
                    <span style={{ 
                      padding: '4px 8px',
                      borderRadius: '4px',
                      backgroundColor: 
                        job.status === 'completed' ? '#d4edda' :
                        job.status === 'failed' ? '#f8d7da' :
                        job.status === 'processing' ? '#d1ecf1' : '#fff3cd',
                      color: 
                        job.status === 'completed' ? '#155724' :
                        job.status === 'failed' ? '#721c24' :
                        job.status === 'processing' ? '#0c5460' : '#856404',
                      fontSize: '12px'
                    }}>
                      {job.status}
                    </span>
                  </div>
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div>Product: {job.productId}</div>
                      <div>Format: {job.settings.format}</div>
                    </div>
                    <div>
                      Progress: {job.progress}%
                      <div style={{
                        width: '100px',
                        height: '8px',
                        backgroundColor: '#f0f0f0',
                        borderRadius: '4px',
                        marginTop: '5px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${job.progress}%`,
                          height: '100%',
                          backgroundColor: '#00F3FF',
                          borderRadius: '4px'
                        }}></div>
                      </div>
                    </div>
                  </div>
                  {job.error && (
                    <div style={{ 
                      color: '#dc3545',
                      fontSize: '12px',
                      marginTop: '5px'
                    }}>
                      Error: {job.error}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          {/* Upload model */}
          {selectedProduct && (
            <div style={{
              backgroundColor: '#f9f9f9',
              padding: '20px',
              borderRadius: '8px',
              marginTop: '20px'
            }}>
              <h3>Upload 3D Model for {selectedProduct.name}</h3>
              <input
                type="file"
                accept=".glb,.gltf,.fbx,.obj"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleModelUpload(selectedProduct.id, e.target.files[0]);
                  }
                }}
                style={{
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              />
              <div style={{ 
                fontSize: '12px',
                color: '#666',
                marginTop: '5px'
              }}>
                Supported formats: GLB, GLTF, FBX, OBJ
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;