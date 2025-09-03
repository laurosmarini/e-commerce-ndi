// Product management service
import { Vector3 } from 'three';

// Product interface
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  tags: string[];
  images: string[]; // Image URLs
  modelUrl?: string; // 3D model URL
  textureUrl?: string; // Texture URL
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  weight?: number;
  materials: string[];
  variants: ProductVariant[];
  metadata: {
    createdAt: number;
    updatedAt: number;
    version: number;
  };
}

// Product variant interface
export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  sku: string;
  stock: number;
  attributes: { [key: string]: string }; // Color, size, etc.
  modelUrl?: string;
  textureUrl?: string;
}

// Product category interface
export interface ProductCategory {
  id: string;
  name: string;
  description: string;
  parentId?: string;
  children: string[]; // Category IDs
  metadata: {
    createdAt: number;
    updatedAt: number;
  };
}

// Product management service
class ProductManagementService {
  private products: Map<string, Product> = new Map();
  private categories: Map<string, ProductCategory> = new Map();
  
  // Add product
  addProduct(product: Product): void {
    this.products.set(product.id, product);
  }
  
  // Get product by ID
  getProduct(id: string): Product | undefined {
    return this.products.get(id);
  }
  
  // Get all products
  getProducts(): Product[] {
    return Array.from(this.products.values());
  }
  
  // Get products by category
  getProductsByCategory(categoryId: string): Product[] {
    return Array.from(this.products.values()).filter(
      product => product.category === categoryId
    );
  }
  
  // Get products by tag
  getProductsByTag(tag: string): Product[] {
    return Array.from(this.products.values()).filter(
      product => product.tags.includes(tag)
    );
  }
  
  // Update product
  updateProduct(id: string, updates: Partial<Product>): boolean {
    const product = this.products.get(id);
    if (!product) return false;
    
    // Merge updates
    Object.assign(product, updates);
    product.metadata.updatedAt = Date.now();
    product.metadata.version += 1;
    
    return true;
  }
  
  // Delete product
  deleteProduct(id: string): boolean {
    return this.products.delete(id);
  }
  
  // Add category
  addCategory(category: ProductCategory): void {
    this.categories.set(category.id, category);
  }
  
  // Get category by ID
  getCategory(id: string): ProductCategory | undefined {
    return this.categories.get(id);
  }
  
  // Get all categories
  getCategories(): ProductCategory[] {
    return Array.from(this.categories.values());
  }
  
  // Get category tree
  getCategoryTree(): ProductCategory[] {
    const categories = Array.from(this.categories.values());
    const rootCategories = categories.filter(cat => !cat.parentId);
    
    // Add children to each category
    rootCategories.forEach(category => {
      category.children = categories
        .filter(cat => cat.parentId === category.id)
        .map(cat => cat.id);
    });
    
    return rootCategories;
  }
  
  // Search products
  searchProducts(query: string): Product[] {
    const lowerQuery = query.toLowerCase();
    
    return Array.from(this.products.values()).filter(product => {
      return (
        product.name.toLowerCase().includes(lowerQuery) ||
        product.description.toLowerCase().includes(lowerQuery) ||
        product.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
        product.category.toLowerCase().includes(lowerQuery)
      );
    });
  }
  
  // Get product variants
  getProductVariants(productId: string): ProductVariant[] {
    const product = this.products.get(productId);
    return product ? product.variants : [];
  }
  
  // Get variant by ID
  getVariant(productId: string, variantId: string): ProductVariant | undefined {
    const product = this.products.get(productId);
    if (!product) return undefined;
    
    return product.variants.find(variant => variant.id === variantId);
  }
  
  // Update stock for variant
  updateVariantStock(productId: string, variantId: string, stock: number): boolean {
    const product = this.products.get(productId);
    if (!product) return false;
    
    const variant = product.variants.find(v => v.id === variantId);
    if (!variant) return false;
    
    variant.stock = stock;
    product.metadata.updatedAt = Date.now();
    
    return true;
  }
  
  // Import products from JSON
  importProducts(products: Product[]): void {
    products.forEach(product => {
      this.addProduct(product);
    });
  }
  
  // Export products to JSON
  exportProducts(): Product[] {
    return this.getProducts();
  }
}

// Export singleton instance
const productManagementService = new ProductManagementService();
export default productManagementService;