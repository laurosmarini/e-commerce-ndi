import React, { useState } from 'react';
import { useCartStore } from '../../store/useCartStore';
import { useUserStore } from '../../store/useUserStore';

interface CheckoutForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  paymentMethod: 'stripe' | 'paypal' | 'apple-pay';
}

const CheckoutFlow: React.FC = () => {
  const { items, totalPrice, clearCart } = useCartStore();
  const { user, isAuthenticated } = useUserStore();
  
  const [currentStep, setCurrentStep] = useState<'shipping' | 'payment' | 'confirmation'>('shipping');
  const [formData, setFormData] = useState<CheckoutForm>({
    firstName: user?.name?.split(' ')[0] || '',
    lastName: user?.name?.split(' ')[1] || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    paymentMethod: 'stripe'
  });

  const [isProcessing, setIsProcessing] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const handleInputChange = (field: keyof CheckoutForm, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNextStep = () => {
    if (currentStep === 'shipping') {
      setCurrentStep('payment');
    } else if (currentStep === 'payment') {
      handlePayment();
    }
  };

  const handlePreviousStep = () => {
    if (currentStep === 'payment') {
      setCurrentStep('shipping');
    }
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      setCurrentStep('confirmation');
      clearCart();
    }, 3000);
  };

  const renderShippingForm = () => (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ color: 'white', marginBottom: '30px', textAlign: 'center' }}>
        Shipping Information
      </h2>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <div>
          <label style={{ color: 'white', display: 'block', marginBottom: '8px' }}>
            First Name *
          </label>
          <input
            type="text"
            value={formData.firstName}
            onChange={(e) => handleInputChange('firstName', e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              border: '2px solid rgba(0, 243, 255, 0.3)',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              outline: 'none'
            }}
          />
        </div>
        
        <div>
          <label style={{ color: 'white', display: 'block', marginBottom: '8px' }}>
            Last Name *
          </label>
          <input
            type="text"
            value={formData.lastName}
            onChange={(e) => handleInputChange('lastName', e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              border: '2px solid rgba(0, 243, 255, 0.3)',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              outline: 'none'
            }}
          />
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ color: 'white', display: 'block', marginBottom: '8px' }}>
          Email *
        </label>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            border: '2px solid rgba(0, 243, 255, 0.3)',
            borderRadius: '10px',
            background: 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            outline: 'none'
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ color: 'white', display: 'block', marginBottom: '8px' }}>
          Phone *
        </label>
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) => handleInputChange('phone', e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            border: '2px solid rgba(0, 243, 255, 0.3)',
            borderRadius: '10px',
            background: 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            outline: 'none'
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ color: 'white', display: 'block', marginBottom: '8px' }}>
          Address *
        </label>
        <input
          type="text"
          value={formData.address}
          onChange={(e) => handleInputChange('address', e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            border: '2px solid rgba(0, 243, 255, 0.3)',
            borderRadius: '10px',
            background: 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            outline: 'none'
          }}
        />
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: '20px',
        marginBottom: '20px'
      }}>
        <div>
          <label style={{ color: 'white', display: 'block', marginBottom: '8px' }}>
            City *
          </label>
          <input
            type="text"
            value={formData.city}
            onChange={(e) => handleInputChange('city', e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              border: '2px solid rgba(0, 243, 255, 0.3)',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              outline: 'none'
            }}
          />
        </div>
        
        <div>
          <label style={{ color: 'white', display: 'block', marginBottom: '8px' }}>
            State *
          </label>
          <input
            type="text"
            value={formData.state}
            onChange={(e) => handleInputChange('state', e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              border: '2px solid rgba(0, 243, 255, 0.3)',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              outline: 'none'
            }}
          />
        </div>
        
        <div>
          <label style={{ color: 'white', display: 'block', marginBottom: '8px' }}>
            ZIP Code *
          </label>
          <input
            type="text"
            value={formData.zipCode}
            onChange={(e) => handleInputChange('zipCode', e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              border: '2px solid rgba(0, 243, 255, 0.3)',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              outline: 'none'
            }}
          />
        </div>
      </div>
    </div>
  );

  const renderPaymentForm = () => (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ color: 'white', marginBottom: '30px', textAlign: 'center' }}>
        Payment Method
      </h2>
      
      <div style={{ marginBottom: '30px' }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px'
        }}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            padding: '15px',
            border: formData.paymentMethod === 'stripe' ? '2px solid #00F3FF' : '2px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '10px',
            background: formData.paymentMethod === 'stripe' ? 'rgba(0, 243, 255, 0.1)' : 'rgba(255, 255, 255, 0.1)',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}>
            <input
              type="radio"
              name="paymentMethod"
              value="stripe"
              checked={formData.paymentMethod === 'stripe'}
              onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
              style={{ marginRight: '10px' }}
            />
            <span style={{ color: 'white', fontSize: '16px' }}>💳 Credit Card (Stripe)</span>
          </label>
          
          <label style={{
            display: 'flex',
            alignItems: 'center',
            padding: '15px',
            border: formData.paymentMethod === 'paypal' ? '2px solid #00F3FF' : '2px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '10px',
            background: formData.paymentMethod === 'paypal' ? 'rgba(0, 243, 255, 0.1)' : 'rgba(255, 255, 255, 0.1)',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}>
            <input
              type="radio"
              name="paymentMethod"
              value="paypal"
              checked={formData.paymentMethod === 'paypal'}
              onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
              style={{ marginRight: '10px' }}
            />
            <span style={{ color: 'white', fontSize: '16px' }}>📱 PayPal</span>
          </label>
          
          <label style={{
            display: 'flex',
            alignItems: 'center',
            padding: '15px',
            border: formData.paymentMethod === 'apple-pay' ? '2px solid #00F3FF' : '2px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '10px',
            background: formData.paymentMethod === 'apple-pay' ? 'rgba(0, 243, 255, 0.1)' : 'rgba(255, 255, 255, 0.1)',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}>
            <input
              type="radio"
              name="paymentMethod"
              value="apple-pay"
              checked={formData.paymentMethod === 'apple-pay'}
              onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
              style={{ marginRight: '10px' }}
            />
            <span style={{ color: 'white', fontSize: '16px' }}>🍎 Apple Pay</span>
          </label>
        </div>
      </div>

      {/* Payment form would go here based on selected method */}
      {formData.paymentMethod === 'stripe' && (
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          padding: '20px',
          borderRadius: '10px',
          border: '2px solid rgba(0, 243, 255, 0.3)'
        }}>
          <p style={{ color: 'rgba(255, 255, 255, 0.8)', textAlign: 'center' }}>
            Stripe payment form would be integrated here
          </p>
        </div>
      )}
    </div>
  );

  const renderConfirmation = () => (
    <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
      <div style={{
        fontSize: '4rem',
        marginBottom: '20px',
        animation: 'bounce 1s infinite'
      }}>
        ✅
      </div>
      
      <h2 style={{ color: 'white', marginBottom: '20px' }}>
        Order Confirmed!
      </h2>
      
      <p style={{ color: 'rgba(255, 255, 255, 0.8)', marginBottom: '30px' }}>
        Thank you for your purchase! Your order has been successfully placed and will be shipped soon.
      </p>
      
      <div style={{
        background: 'rgba(0, 243, 255, 0.1)',
        padding: '20px',
        borderRadius: '10px',
        border: '2px solid rgba(0, 243, 255, 0.3)',
        marginBottom: '30px'
      }}>
        <h3 style={{ color: 'white', marginBottom: '15px' }}>Order Summary</h3>
        <div style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
          <p>Order Total: <strong style={{ color: '#00FFA3' }}>{formatPrice(totalPrice)}</strong></p>
          <p>Items: {items.length}</p>
          <p>Order ID: #{Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
        </div>
      </div>
      
      <button
        onClick={() => window.location.href = '/'}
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
        Continue Shopping
      </button>
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh',
      padding: '100px 20px 20px',
      background: 'linear-gradient(135deg, #050512 0%, #1a1a3a 100%)'
    }}>
      {/* Progress Bar */}
      <div style={{
        maxWidth: '800px',
        margin: '0 auto 50px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: currentStep === 'shipping' || currentStep === 'payment' || currentStep === 'confirmation' 
              ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' 
              : 'rgba(255, 255, 255, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold'
          }}>
            1
          </div>
          <span style={{ color: 'white' }}>Shipping</span>
        </div>
        
        <div style={{
          flex: 1,
          height: '2px',
          background: currentStep === 'payment' || currentStep === 'confirmation' 
            ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' 
            : 'rgba(255, 255, 255, 0.3)',
          margin: '0 20px'
        }} />
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: currentStep === 'payment' || currentStep === 'confirmation' 
              ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' 
              : 'rgba(255, 255, 255, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold'
          }}>
            2
          </div>
          <span style={{ color: 'white' }}>Payment</span>
        </div>
        
        <div style={{
          flex: 1,
          height: '2px',
          background: currentStep === 'confirmation' 
            ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' 
            : 'rgba(255, 255, 255, 0.3)',
          margin: '0 20px'
        }} />
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: currentStep === 'confirmation' 
              ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' 
              : 'rgba(255, 255, 255, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold'
          }}>
            3
          </div>
          <span style={{ color: 'white' }}>Confirmation</span>
        </div>
      </div>

      {/* Content */}
      {currentStep === 'shipping' && renderShippingForm()}
      {currentStep === 'payment' && renderPaymentForm()}
      {currentStep === 'confirmation' && renderConfirmation()}

      {/* Navigation Buttons */}
      {currentStep !== 'confirmation' && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          maxWidth: '600px',
          margin: '50px auto 0',
          gap: '20px'
        }}>
          {currentStep === 'payment' && (
            <button
              onClick={handlePreviousStep}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                padding: '15px 30px',
                borderRadius: '25px',
                fontSize: '16px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
              }}
            >
              ← Back
            </button>
          )}
          
          <button
            onClick={handleNextStep}
            disabled={isProcessing}
            style={{
              background: isProcessing ? 'rgba(255, 255, 255, 0.3)' : 'linear-gradient(135deg, #00F3FF, #FF00E4)',
              color: 'white',
              border: 'none',
              padding: '15px 30px',
              borderRadius: '25px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              marginLeft: 'auto'
            }}
            onMouseOver={(e) => {
              if (!isProcessing) {
                e.currentTarget.style.transform = 'scale(1.05)';
              }
            }}
            onMouseOut={(e) => {
              if (!isProcessing) {
                e.currentTarget.style.transform = 'scale(1)';
              }
            }}
          >
            {isProcessing ? 'Processing...' : currentStep === 'shipping' ? 'Continue to Payment' : 'Complete Order'}
          </button>
        </div>
      )}

      {/* Holographic Animation CSS */}
      <style>{`
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
      `}</style>
    </div>
  );
};

export default CheckoutFlow;
