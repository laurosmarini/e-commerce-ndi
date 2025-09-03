import React, { useState, useEffect } from 'react';
import ThreeScene from './components/three/ThreeScene';
import WASMTest from './components/WASMTest';
import PhysicsTest from './components/PhysicsTest';
import GestureTutorial from './components/gestures/GestureTutorial';
import ProductCatalog from './components/ecommerce/ProductCatalog';
import CheckoutFlow from './components/ecommerce/CheckoutFlow';
import Header from './components/common/Header';

interface AppProps {
  initialTab?: 'home' | 'catalog' | 'checkout' | 'wasm' | 'physics' | 'gestures';
}

function App({ initialTab = 'home' }: AppProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'catalog' | 'checkout' | 'wasm' | 'physics' | 'gestures'>(initialTab);
  
  // Update URL when tab changes
  const handleTabChange = (tab: 'home' | 'catalog' | 'checkout' | 'wasm' | 'physics' | 'gestures') => {
    setActiveTab(tab);
    const path = tab === 'home' ? '/' : `/${tab}`;
    window.history.pushState({}, '', path);
  };

  // Handle browser back/forward
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/checkout') setActiveTab('checkout');
      else if (path === '/catalog') setActiveTab('catalog');
      else if (path === '/gestures') setActiveTab('gestures');
      else if (path === '/wasm') setActiveTab('wasm');
      else if (path === '/physics') setActiveTab('physics');
      else setActiveTab('home');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  
  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div style={{
            minHeight: '100vh',
            padding: '20px',
            background: 'linear-gradient(135deg, #050512 0%, #1a1a3a 100%)',
            color: 'white',
            textAlign: 'center'
          }}>
            <div style={{
              maxWidth: '800px',
              margin: '0 auto',
              padding: '40px 20px'
            }}>
              <h1 style={{
                fontSize: '3.5rem',
                marginBottom: '20px',
                background: 'linear-gradient(135deg, #00F3FF, #FF00E4)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: 'bold'
              }}>
                Welcome to the Future of Shopping
              </h1>
              
              <p style={{
                fontSize: '1.3rem',
                marginBottom: '40px',
                color: 'rgba(255, 255, 255, 0.8)',
                lineHeight: '1.6'
              }}>
                Experience holographic 3D visualization, AI-powered recommendations, 
                and gesture-based interaction in our revolutionary e-commerce platform.
              </p>
              
              <div style={{
                display: 'flex',
                gap: '20px',
                justifyContent: 'center',
                flexWrap: 'wrap',
                marginBottom: '60px'
              }}>
                <button
                  onClick={() => handleTabChange('catalog')}
                  style={{
                    background: 'linear-gradient(135deg, #00F3FF, #FF00E4)',
                    color: 'white',
                    border: 'none',
                    padding: '15px 30px',
                    borderRadius: '25px',
                    fontSize: '18px',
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
                  🛍️ Start Shopping
                </button>
                
                <button
                  onClick={() => handleTabChange('gestures')}
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    border: '2px solid rgba(0, 243, 255, 0.5)',
                    padding: '15px 30px',
                    borderRadius: '25px',
                    fontSize: '18px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = 'rgba(0, 243, 255, 0.2)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                  }}
                >
                  ✋ Learn Gestures
                </button>
              </div>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '30px',
                marginTop: '60px'
              }}>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  padding: '30px',
                  borderRadius: '20px',
                  border: '2px solid rgba(0, 243, 255, 0.3)',
                  backdropFilter: 'blur(10px)'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🎮</div>
                  <h3 style={{ margin: '0 0 15px 0', color: '#00F3FF' }}>3D Holographic View</h3>
                  <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.8)' }}>
                    Explore products in stunning 3D with holographic effects and real-time lighting.
                  </p>
                </div>
                
                <div style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  padding: '30px',
                  borderRadius: '20px',
                  border: '2px solid rgba(0, 243, 255, 0.3)',
                  backdropFilter: 'blur(10px)'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🤖</div>
                  <h3 style={{ margin: '0 0 15px 0', color: '#00F3FF' }}>AI Assistant</h3>
                  <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.8)' }}>
                    Get personalized recommendations and help from our AI shopping assistant.
                  </p>
                </div>
                
                <div style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  padding: '30px',
                  borderRadius: '20px',
                  border: '2px solid rgba(0, 243, 255, 0.3)',
                  backdropFilter: 'blur(10px)'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '20px' }}>⚡</div>
                  <h3 style={{ margin: '0 0 15px 0', color: '#00F3FF' }}>WebAssembly</h3>
                  <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.8)' }}>
                    High-performance gesture recognition and 3D processing powered by WASM.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      case 'catalog':
        return <ProductCatalog />;
      case 'checkout':
        return <CheckoutFlow />;
      case 'wasm':
        return <WASMTest />;
      case 'physics':
        return <PhysicsTest />;
      case 'gestures':
        return <GestureTutorial />;
      default:
        return <ProductCatalog />;
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #050512 0%, #1a1a3a 100%)',
      display: 'flex'
    }}>
      {/* Header */}
      <Header />
      
      {/* Navigation Tabs */}
      <div style={{
        position: 'fixed',
        left: 0,
        top: '80px',
        bottom: 0,
        width: '80px',
        background: 'rgba(0, 0, 0, 0.9)',
        backdropFilter: 'blur(20px)',
        borderRight: '2px solid rgba(0, 243, 255, 0.3)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '20px 0',
        zIndex: 50
      }}>
        <button
          onClick={() => handleTabChange('home')}
          style={{
            background: activeTab === 'home' ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' : 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            border: 'none',
            width: '50px',
            height: '50px',
            borderRadius: '15px',
            marginBottom: '15px',
            cursor: 'pointer',
            fontSize: '20px',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Home"
        >
          🏠
        </button>
        
        <button
          onClick={() => handleTabChange('catalog')}
          style={{
            background: activeTab === 'catalog' ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' : 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            border: 'none',
            width: '50px',
            height: '50px',
            borderRadius: '15px',
            marginBottom: '15px',
            cursor: 'pointer',
            fontSize: '20px',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Store"
        >
          🛍️
        </button>
        
        <button
          onClick={() => handleTabChange('gestures')}
          style={{
            background: activeTab === 'gestures' ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' : 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            border: 'none',
            width: '50px',
            height: '50px',
            borderRadius: '15px',
            marginBottom: '15px',
            cursor: 'pointer',
            fontSize: '20px',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Gestures"
        >
          ✋
        </button>
        
        <button
          onClick={() => handleTabChange('wasm')}
          style={{
            background: activeTab === 'wasm' ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' : 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            border: 'none',
            width: '50px',
            height: '50px',
            borderRadius: '15px',
            marginBottom: '15px',
            cursor: 'pointer',
            fontSize: '20px',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="WASM"
        >
          ⚡
        </button>
        
        <button
          onClick={() => handleTabChange('physics')}
          style={{
            background: activeTab === 'physics' ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' : 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            border: 'none',
            width: '50px',
            height: '50px',
            borderRadius: '15px',
            marginBottom: '15px',
            cursor: 'pointer',
            fontSize: '20px',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Physics"
        >
          🌊
        </button>
      </div>
      
      {/* Main Content */}
      <div style={{ 
        marginLeft: '80px',
        flex: 1,
        paddingTop: '80px',
        height: '100vh',
        overflow: 'auto'
      }}>
        {renderContent()}
      </div>
    </div>
  );
}

export default App;
