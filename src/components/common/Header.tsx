import React from 'react';
import { useCartStore } from '../../store/useCartStore';
import { useUserStore } from '../../store/useUserStore';
import { useAIStore } from '../../store/useAIStore';
import ShoppingCart from '../ecommerce/ShoppingCart';
import AIAssistant from '../ai/AIAssistant';

const Header: React.FC = () => {
  const { totalItems, totalPrice, isOpen, toggleCart } = useCartStore();
  const { user, isAuthenticated, logout } = useUserStore();
  const { assistant, toggleAssistant } = useAIStore();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  return (
    <>
      <header style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        background: 'rgba(0, 0, 0, 0.9)',
        backdropFilter: 'blur(20px)',
        borderBottom: '2px solid rgba(0, 243, 255, 0.3)',
        zIndex: 100,
        padding: '15px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        {/* Logo */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '15px'
        }}>
          <div style={{
            fontSize: '2rem',
            background: 'linear-gradient(135deg, #00F3FF, #FF00E4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 'bold'
          }}>
            🌟
          </div>
          <h1 style={{
            margin: 0,
            fontSize: '1.8rem',
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #00F3FF, #FF00E4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Holographic Store
          </h1>
        </div>

        {/* Navigation */}
        <nav style={{
          display: 'flex',
          gap: '20px',
          alignItems: 'center'
        }}>
          <a href="#home" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '8px 16px',
            borderRadius: '20px',
            transition: 'all 0.3s ease',
            fontSize: '16px'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'rgba(0, 243, 255, 0.2)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
          >
            Home
          </a>
          <a href="#products" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '8px 16px',
            borderRadius: '20px',
            transition: 'all 0.3s ease',
            fontSize: '16px'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'rgba(0, 243, 255, 0.2)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
          >
            Products
          </a>
          <a href="#about" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '8px 16px',
            borderRadius: '20px',
            transition: 'all 0.3s ease',
            fontSize: '16px'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'rgba(0, 243, 255, 0.2)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
          >
            About
          </a>
        </nav>

        {/* User and Cart */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '15px'
        }}>
          {/* User Menu */}
          {isAuthenticated ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #00F3FF, #FF00E4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '18px'
              }}>
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div style={{ color: 'white', fontSize: '14px' }}>
                {user?.name}
              </div>
              <button
                onClick={logout}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: 'white',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <button style={{
              background: 'linear-gradient(135deg, #00F3FF, #FF00E4)',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '25px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold',
              transition: 'all 0.3s ease'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
            >
              Login
            </button>
          )}

          {/* AI Assistant Button */}
          <button
            onClick={toggleAssistant}
            style={{
              background: assistant.isVisible ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' : 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              border: '2px solid rgba(0, 243, 255, 0.5)',
              padding: '12px 20px',
              borderRadius: '25px',
              cursor: 'pointer',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              transition: 'all 0.3s ease',
              position: 'relative'
            }}
            onMouseOver={(e) => {
              if (!assistant.isVisible) {
                e.currentTarget.style.background = 'rgba(0, 243, 255, 0.2)';
                e.currentTarget.style.borderColor = '#00F3FF';
              }
            }}
            onMouseOut={(e) => {
              if (!assistant.isVisible) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.borderColor = 'rgba(0, 243, 255, 0.5)';
              }
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>🤖</span>
            <span>AI Assistant</span>
            {assistant.isListening && (
              <div style={{
                position: 'absolute',
                top: '-8px',
                right: '-8px',
                background: '#FF00E4',
                color: 'white',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
                border: '2px solid rgba(0, 0, 0, 0.8)',
                animation: 'pulse 1s infinite'
              }}>
                🎤
              </div>
            )}
          </button>

          {/* Cart Button */}
          <button
            onClick={toggleCart}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              border: '2px solid rgba(0, 243, 255, 0.5)',
              padding: '12px 20px',
              borderRadius: '25px',
              cursor: 'pointer',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              transition: 'all 0.3s ease',
              position: 'relative'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(0, 243, 255, 0.2)';
              e.currentTarget.style.borderColor = '#00F3FF';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.borderColor = 'rgba(0, 243, 255, 0.5)';
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>🛒</span>
            <span>Cart</span>
            {totalItems > 0 && (
              <div style={{
                position: 'absolute',
                top: '-8px',
                right: '-8px',
                background: '#FF00E4',
                color: 'white',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
                border: '2px solid rgba(0, 0, 0, 0.8)'
              }}>
                {totalItems > 99 ? '99+' : totalItems}
              </div>
            )}
          </button>

          {/* Cart Preview */}
          {totalItems > 0 && (
            <div style={{
              background: 'rgba(0, 243, 255, 0.1)',
              border: '1px solid rgba(0, 243, 255, 0.3)',
              borderRadius: '10px',
              padding: '8px 12px',
              color: 'white',
              fontSize: '14px',
              fontWeight: 'bold'
            }}>
              {formatPrice(totalPrice)}
            </div>
          )}
        </div>
      </header>

      {/* Shopping Cart Sidebar */}
      <ShoppingCart />

      {/* AI Assistant */}
      <AIAssistant />

      {/* Spacer for fixed header */}
      <div style={{ height: '80px' }} />

      {/* Holographic Animation CSS */}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
    </>
  );
};

export default Header;
