// Shopping cart service
import productManagementService, { Product, ProductVariant } from './ProductManagementService';

// Cart item interface
export interface CartItem {
  productId: string;
  variantId?: string;
  quantity: number;
  price: number; // Price at time of adding to cart
  name: string;
  image?: string;
}

// Cart interface
export interface Cart {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  currency: string;
  createdAt: number;
  updatedAt: number;
}

// Shopping cart service
class ShoppingCartService {
  private carts: Map<string, Cart> = new Map();
  private taxRate: number = 0.08; // 8% tax
  private shippingCost: number = 5.99; // Flat rate shipping
  
  // Get or create cart for user
  getCart(userId: string): Cart {
    let cart = this.carts.get(userId);
    
    if (!cart) {
      cart = {
        id: userId,
        items: [],
        subtotal: 0,
        tax: 0,
        shipping: 0,
        total: 0,
        currency: 'USD',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      this.carts.set(userId, cart);
    }
    
    return cart;
  }
  
  // Add item to cart
  addItem(userId: string, productId: string, quantity: number = 1, variantId?: string): Cart {
    const cart = this.getCart(userId);
    const product = productManagementService.getProduct(productId);
    
    if (!product) {
      throw new Error(`Product ${productId} not found`);
    }
    
    // Find existing item
    const existingItemIndex = cart.items.findIndex(item => 
      item.productId === productId && item.variantId === variantId
    );
    
    if (existingItemIndex >= 0) {
      // Update quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      let price = product.price;
      let name = product.name;
      let image = product.images[0];
      
      // If variant specified, use variant price
      if (variantId) {
        const variant = productManagementService.getVariant(productId, variantId);
        if (variant) {
          price = variant.price;
          name = `${product.name} - ${variant.name}`;
        }
      }
      
      const newItem: CartItem = {
        productId,
        variantId,
        quantity,
        price,
        name,
        image
      };
      
      cart.items.push(newItem);
    }
    
    // Update cart totals
    this.updateCartTotals(cart);
    
    return cart;
  }
  
  // Remove item from cart
  removeItem(userId: string, productId: string, variantId?: string): Cart {
    const cart = this.getCart(userId);
    
    cart.items = cart.items.filter(item => 
      !(item.productId === productId && item.variantId === variantId)
    );
    
    // Update cart totals
    this.updateCartTotals(cart);
    
    return cart;
  }
  
  // Update item quantity
  updateItemQuantity(userId: string, productId: string, quantity: number, variantId?: string): Cart {
    const cart = this.getCart(userId);
    
    const item = cart.items.find(item => 
      item.productId === productId && item.variantId === variantId
    );
    
    if (item) {
      item.quantity = Math.max(0, quantity);
      
      // Remove item if quantity is 0
      if (item.quantity === 0) {
        return this.removeItem(userId, productId, variantId);
      }
    }
    
    // Update cart totals
    this.updateCartTotals(cart);
    
    return cart;
  }
  
  // Clear cart
  clearCart(userId: string): Cart {
    const cart = this.getCart(userId);
    cart.items = [];
    this.updateCartTotals(cart);
    return cart;
  }
  
  // Update cart totals
  private updateCartTotals(cart: Cart): void {
    // Calculate subtotal
    cart.subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Calculate tax
    cart.tax = cart.subtotal * this.taxRate;
    
    // Calculate shipping (free shipping over $50)
    cart.shipping = cart.subtotal >= 50 ? 0 : this.shippingCost;
    
    // Calculate total
    cart.total = cart.subtotal + cart.tax + cart.shipping;
    
    // Update timestamp
    cart.updatedAt = Date.now();
  }
  
  // Get cart item count
  getItemCount(userId: string): number {
    const cart = this.getCart(userId);
    return cart.items.reduce((count, item) => count + item.quantity, 0);
  }
  
  // Check if product is in cart
  isInCart(userId: string, productId: string, variantId?: string): boolean {
    const cart = this.getCart(userId);
    return cart.items.some(item => 
      item.productId === productId && item.variantId === variantId
    );
  }
  
  // Get cart items
  getItems(userId: string): CartItem[] {
    const cart = this.getCart(userId);
    return [...cart.items];
  }
  
  // Apply discount code
  applyDiscount(userId: string, code: string): Cart {
    // In a real implementation, this would check discount codes
    // For now, we'll just return the cart unchanged
    console.log(`Applying discount code: ${code}`);
    return this.getCart(userId);
  }
  
  // Set shipping cost
  setShippingCost(cost: number): void {
    this.shippingCost = cost;
  }
  
  // Set tax rate
  setTaxRate(rate: number): void {
    this.taxRate = rate;
  }
  
  // Get cart summary
  getCartSummary(userId: string): {
    itemCount: number;
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
    currency: string;
  } {
    const cart = this.getCart(userId);
    return {
      itemCount: this.getItemCount(userId),
      subtotal: cart.subtotal,
      tax: cart.tax,
      shipping: cart.shipping,
      total: cart.total,
      currency: cart.currency
    };
  }
}

// Export singleton instance
const shoppingCartService = new ShoppingCartService();
export default shoppingCartService;