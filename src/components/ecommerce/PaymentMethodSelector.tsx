import React, { useState } from 'react';
import paymentService, { PaymentMethod, PaymentDetails, PaymentResult } from './PaymentService';
import StripePayment from './StripePayment';
import PayPalPayment from './PayPalPayment';

// Payment method selector props
interface PaymentMethodSelectorProps {
  paymentDetails: PaymentDetails;
  onPaymentComplete: (result: PaymentResult) => void;
  onBack?: () => void;
}

// Payment method selector component
const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({ 
  paymentDetails, 
  onPaymentComplete,
  onBack
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  
  // Handle payment method selection
  const handleMethodSelect = (method: PaymentMethod) => {
    setSelectedMethod(method);
  };
  
  // Handle back to method selection
  const handleBackToMethods = () => {
    setSelectedMethod(null);
  };
  
  // Render payment method options
  if (!selectedMethod) {
    return (
      <div style={{
        maxWidth: '500px',
        margin: '0 auto',
        padding: '20px'
      }}>
        <h2 style={{ 
          color: '#00F3FF',
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          Select Payment Method
        </h2>
        
        <div style={{ 
          marginBottom: '20px',
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px'
        }}>
          <div style={{ 
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '10px'
          }}>
            <span>Order Total:</span>
            <span style={{ fontWeight: 'bold' }}>
              {paymentService.formatAmount(paymentDetails.amount, paymentDetails.currency)}
            </span>
          </div>
          <div style={{ 
            display: 'flex',
            justifyContent: 'space-between'
          }}>
            <span>Description:</span>
            <span>{paymentDetails.description}</span>
          </div>
        </div>
        
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px',
          marginBottom: '30px'
        }}>
          <button
            onClick={() => handleMethodSelect('stripe')}
            style={{
              padding: '20px',
              backgroundColor: '#fff',
              border: '2px solid #00F3FF',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e6f7ff';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fff';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ 
              fontSize: '24px',
              marginBottom: '10px'
            }}>
              💳
            </div>
            <div style={{ 
              fontWeight: 'bold',
              color: '#00F3FF'
            }}>
              Credit Card
            </div>
            <div style={{ 
              fontSize: '12px',
              color: '#666',
              marginTop: '5px'
            }}>
              Visa, Mastercard, etc.
            </div>
          </button>
          
          <button
            onClick={() => handleMethodSelect('paypal')}
            style={{
              padding: '20px',
              backgroundColor: '#fff',
              border: '2px solid #00F3FF',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e6f7ff';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fff';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ 
              fontSize: '24px',
              marginBottom: '10px'
            }}>
              🅿️
            </div>
            <div style={{ 
              fontWeight: 'bold',
              color: '#00F3FF'
            }}>
              PayPal
            </div>
            <div style={{ 
              fontSize: '12px',
              color: '#666',
              marginTop: '5px'
            }}>
              Pay with PayPal account
            </div>
          </button>
          
          {paymentService.isApplePayAvailable() && (
            <button
              onClick={() => handleMethodSelect('apple-pay')}
              style={{
                padding: '20px',
                backgroundColor: '#fff',
                border: '2px solid #00F3FF',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#e6f7ff';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#fff';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{ 
                fontSize: '24px',
                marginBottom: '10px'
              }}>
                
              </div>
              <div style={{ 
                fontWeight: 'bold',
                color: '#00F3FF'
              }}>
                Apple Pay
              </div>
              <div style={{ 
                fontSize: '12px',
                color: '#666',
                marginTop: '5px'
              }}>
                Pay with Apple device
              </div>
            </button>
          )}
          
          {/* Google Pay would be added here when available */}
        </div>
        
        {onBack && (
          <div style={{ 
            display: 'flex',
            justifyContent: 'center'
          }}>
            <button
              onClick={onBack}
              style={{
                padding: '12px 24px',
                backgroundColor: '#6c757d',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Back to Cart
            </button>
          </div>
        )}
      </div>
    );
  }
  
  // Render selected payment method
  switch (selectedMethod) {
    case 'stripe':
      return (
        <StripePayment 
          paymentDetails={paymentDetails}
          onPaymentComplete={onPaymentComplete}
          onBack={handleBackToMethods}
        />
      );
      
    case 'paypal':
      return (
        <PayPalPayment 
          paymentDetails={paymentDetails}
          onPaymentComplete={onPaymentComplete}
          onBack={handleBackToMethods}
        />
      );
      
    case 'apple-pay':
      // In a real implementation, this would render an Apple Pay component
      return (
        <div style={{
          maxWidth: '400px',
          margin: '0 auto',
          padding: '20px',
          textAlign: 'center'
        }}>
          <h3>Apple Pay</h3>
          <p>Apple Pay payment processing would be implemented here.</p>
          <button onClick={handleBackToMethods}>Back</button>
        </div>
      );
      
    case 'google-pay':
      // In a real implementation, this would render a Google Pay component
      return (
        <div style={{
          maxWidth: '400px',
          margin: '0 auto',
          padding: '20px',
          textAlign: 'center'
        }}>
          <h3>Google Pay</h3>
          <p>Google Pay payment processing would be implemented here.</p>
          <button onClick={handleBackToMethods}>Back</button>
        </div>
      );
      
    default:
      return (
        <div style={{ 
          textAlign: 'center',
          padding: '50px'
        }}>
          <h3>Unsupported payment method</h3>
          <button onClick={handleBackToMethods}>Back</button>
        </div>
      );
  }
};

export default PaymentMethodSelector;