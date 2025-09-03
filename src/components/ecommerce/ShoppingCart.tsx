import React from 'react';
import { useCartStore, CartItem } from '../../store/useCartStore';

const ShoppingCart: React.FC = () => {
  const { 
    items, 
    isOpen, 
    totalItems, 
    totalPrice, 
    removeItem, 
    updateQuantity, 
    clearCart, 
    closeCart 
  } = useCartStore();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const handleCheckout = () => {
    // Navigate to checkout page
    window.location.href = '/checkout';
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      right: 0,
      bottom: 0,
      width: '400px',
      background: 'rgba(0, 0, 0, 0.95)',
      backdropFilter: 'blur(20px)',
      borderLeft: '2px solid rgba(0, 243, 255, 0.5)',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      animation: 'slideIn 0.3s ease-out'
    }}>
      {/* Header */}
      <div style={{
        padding: '20px',
        borderBottom: '2px solid rgba(0, 243, 255, 0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h2 style={{ 
          margin: 0, 
          color: 'white', 
          fontSize: '1.8rem',
          fontWeight: 'bold'
        }}>
          Shopping Cart
        </h2>
        <button
          onClick={closeCart}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            fontSize: '24px',
            cursor: 'pointer',
            padding: '5px',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'none';
          }}
        >
          ×
        </button>
      </div>

      {/* Cart Items */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '20px'
      }}>
        {items.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: 'rgba(255, 255, 255, 0.7)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🛒</div>
            <h3 style={{ margin: '0 0 10px 0', color: 'white' }}>Your cart is empty</h3>
            <p style={{ margin: 0 }}>Add some amazing holographic products to get started!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {items.map((item) => (
              <CartItemComponent key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {items.length > 0 && (
        <div style={{
          padding: '20px',
          borderTop: '2px solid rgba(0, 243, 255, 0.3)',
          background: 'rgba(0, 243, 255, 0.1)'
        }}>
          {/* Summary */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            padding: '15px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '10px'
          }}>
            <div>
              <div style={{ color: 'white', fontSize: '1.2rem', fontWeight: 'bold' }}>
                Total ({totalItems} {totalItems === 1 ? 'item' : 'items'})
              </div>
              <div style={{ color: '#00FFA3', fontSize: '1.5rem', fontWeight: 'bold' }}>
                {formatPrice(totalPrice)}
              </div>
            </div>
            <button
              onClick={clearCart}
              style={{
                background: 'rgba(255, 0, 0, 0.3)',
                color: 'white',
                border: '2px solid rgba(255, 0, 0, 0.5)',
                padding: '8px 16px',
                borderRadius: '20px',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(255, 0, 0, 0.5)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'rgba(255, 0, 0, 0.3)';
              }}
            >
              Clear Cart
            </button>
          </div>

          {/* Checkout Button */}
          <button
            onClick={handleCheckout}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #00F3FF, #FF00E4)',
              color: 'white',
              border: 'none',
              padding: '15px',
              borderRadius: '25px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'scale(1.02)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            Proceed to Checkout
          </button>
        </div>
      )}

      {/* Holographic Animation CSS */}
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

// Cart Item Component
const CartItemComponent: React.FC<{ item: CartItem }> = ({ item }) => {
  const { removeItem, updateQuantity } = useCartStore();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  return (
    <div style={{
      background: 'rgba(255, 255, 255, 0.1)',
      borderRadius: '15px',
      padding: '15px',
      border: '2px solid rgba(0, 243, 255, 0.3)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Holographic Effect */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'linear-gradient(45deg, transparent 30%, rgba(0, 243, 255, 0.05) 50%, transparent 70%)',
        animation: 'holographic-sweep 4s infinite',
        pointerEvents: 'none'
      }} />

      <div style={{ display: 'flex', gap: '15px', position: 'relative', zIndex: 1 }}>
        {/* Product Image */}
        <div style={{
          width: '80px',
          height: '80px',
          background: 'linear-gradient(135deg, #00F3FF20, #FF00E420)',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}>
          {item.modelUrl ? (
            <div style={{ fontSize: '2rem' }}>🎮</div>
          ) : (
            <div style={{ fontSize: '2rem' }}>📱</div>
          )}
        </div>

        {/* Product Details */}
        <div style={{ flex: 1 }}>
          <h4 style={{
            margin: '0 0 5px 0',
            color: 'white',
            fontSize: '1.1rem',
            fontWeight: 'bold'
          }}>
            {item.name}
          </h4>
          
          <div style={{
            color: '#00FFA3',
            fontSize: '1.2rem',
            fontWeight: 'bold',
            marginBottom: '10px'
          }}>
            {formatPrice(item.price)}
          </div>

          {/* Quantity Controls */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <button
              onClick={() => updateQuantity(item.id, Math.max(0, item.quantity - 1))}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: 'none',
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                cursor: 'pointer',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
              }}
            >
              -
            </button>
            
            <span style={{
              color: 'white',
              fontSize: '1.1rem',
              fontWeight: 'bold',
              minWidth: '30px',
              textAlign: 'center'
            }}>
              {item.quantity}
            </span>
            
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              style={{
                background: 'rgba(0, 243, 255, 0.3)',
                color: 'white',
                border: 'none',
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                cursor: 'pointer',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(0, 243, 255, 0.5)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'rgba(0, 243, 255, 0.3)';
              }}
            >
              +
            </button>

            <button
              onClick={() => removeItem(item.id)}
              style={{
                background: 'rgba(255, 0, 0, 0.3)',
                color: 'white',
                border: 'none',
                padding: '5px 10px',
                borderRadius: '15px',
                cursor: 'pointer',
                fontSize: '12px',
                marginLeft: 'auto',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(255, 0, 0, 0.5)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'rgba(255, 0, 0, 0.3)';
              }}
            >
              Remove
            </button>
          </div>

          {/* Subtotal */}
          <div style={{
            color: 'rgba(255, 255, 255, 0.8)',
            fontSize: '0.9rem',
            marginTop: '5px'
          }}>
            Subtotal: {formatPrice(item.price * item.quantity)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShoppingCart;
