import React, { useState, useEffect } from 'react';
import shoppingCartService, { CartItem } from './ShoppingCartService';
import paymentService, { PaymentDetails, PaymentResult } from './PaymentService';
import PaymentMethodSelector from './PaymentMethodSelector';
import useGestureRecognition from '../../hooks/useGestureRecognition'; // Import gesture hook

// Mock user for demo
const mockUser = {
  id: 'user_123',
  email: 'customer@example.com',
  name: 'Test Customer'
};

// Checkout step
type CheckoutStep = 'cart' | 'payment' | 'confirmation';

// Checkout component props
interface CheckoutProps {
  onBack?: () => void;
  onComplete?: () => void;
}

// Checkout component
const Checkout: React.FC<CheckoutProps> = ({ onBack, onComplete }) => {
  const [step, setStep] = useState<CheckoutStep>('cart');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(null);
  const [paymentResult, setPaymentResult] = useState<PaymentResult | null>(null);
  
  // Initialize gesture recognition
  const { lastGesture } = useGestureRecognition();
  
  // Load cart items
  useEffect(() => {
    const items = shoppingCartService.getItems(mockUser.id);
    setCartItems(items);
  }, []);
  
  // Handle gestures
  useEffect(() => {
    if (!lastGesture) return;

    console.log('Gesture detected in Checkout:', lastGesture);

    switch (lastGesture.gesture) {
      case 'swipe_right':
        if (step === 'cart') {
          console.log('Gesture: Proceed to Payment');
          handleProceedToPayment();
        }
        break;
      case 'swipe_left':
        if (step === 'payment' || (step === 'confirmation' && !paymentResult?.success)) {
          console.log('Gesture: Go Back');
          handleBack();
        } else if (step === 'cart' && onBack) {
          console.log('Gesture: Back to Shopping');
          onBack();
        }
        break;
      // Add more gestures for other actions as needed
      // case 'two_finger_tap':
      //   if (step === 'payment') {
      //     console.log('Gesture: Confirm Payment (requires PaymentMethodSelector integration)');
      //     // This would trigger a payment confirmation within PaymentMethodSelector
      //   }
      //   break;
    }
  }, [lastGesture, step, paymentResult, onBack]);
  
  // Handle proceed to payment
  const handleProceedToPayment = () => {
    // Calculate cart total
    const cart = shoppingCartService.getCart(mockUser.id);
    
    // Create payment details
    const details: PaymentDetails = {
      amount: cart.total,
      currency: cart.currency,
      orderId: `order_${Date.now()}`,
      customerEmail: mockUser.email,
      customerName: mockUser.name,
      description: `Order with ${cart.items.length} items`
    };
    
    setPaymentDetails(details);
    setStep('payment');
  };
  
  // Handle payment completion
  const handlePaymentComplete = (result: PaymentResult) => {
    setPaymentResult(result);
    setStep('confirmation');
    
    // Clear cart on successful payment
    if (result.success) {
      shoppingCartService.clearCart(mockUser.id);
      
      // In a real implementation, this would:
      // 1. Send order confirmation email
      // 2. Update inventory
      // 3. Notify warehouse for shipping
      // 4. Store order in database
      
      if (onComplete) {
        setTimeout(onComplete, 3000); // Auto-complete after 3 seconds
      }
    }
  };
  
  // Handle back navigation
  const handleBack = () => {
    if (step === 'payment') {
      setStep('cart');
    } else if (step === 'confirmation' && !paymentResult?.success) {
      setStep('payment');
    } else if (onBack) {
      onBack();
    }
  };
  
  // Render cart step
  if (step === 'cart') {
    return (
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        padding: '20px'
      }}>
        <h2 style={{ 
          color: '#00F3FF',
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          Shopping Cart
        </h2>
        
        {cartItems.length === 0 ? (
          <div style={{ 
            textAlign: 'center',
            padding: '50px'
          }}>
            <h3>Your cart is empty</h3>
            {onBack && (
              <button
                onClick={onBack}
                style={{
                  marginTop: '20px',
                  padding: '12px 24px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Continue Shopping
              </button>
            )}
          </div>
        ) : (
          <>
            <div style={{ 
              marginBottom: '30px'
            }}>
              {cartItems.map(item => (
                <div
                  key={`${item.productId}-${item.variantId || ''}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '15px',
                    borderBottom: '1px solid #eee'
                  }}
                >
                  <div>
                    <div style={{ 
                      fontWeight: 'bold'
                    }}>
                      {item.name}
                    </div>
                    <div style={{ 
                      fontSize: '14px',
                      color: '#666'
                    }}>
                      Qty: {item.quantity}
                    </div>
                  </div>
                  <div style={{ 
                    fontWeight: 'bold'
                  }}>
                    {paymentService.formatAmount(item.price * item.quantity, 'USD')}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Order summary */}
            <div style={{
              backgroundColor: '#f8f9fa',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '30px'
            }}>
              <div style={{ 
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '10px'
              }}>
                <span>Subtotal:</span>
                <span>
                  {paymentService.formatAmount(
                    cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                    'USD'
                  )}
                </span>
              </div>
              <div style={{ 
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '10px'
              }}>
                <span>Tax:</span>
                <span>{paymentService.formatAmount(0, 'USD')}</span>
              </div>
              <div style={{ 
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '10px'
              }}>
                <span>Shipping:</span>
                <span>{paymentService.formatAmount(0, 'USD')}</span>
              </div>
              <div style={{ 
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 'bold',
                borderTop: '1px solid #ddd',
                paddingTop: '10px'
              }}>
                <span>Total:</span>
                <span>
                  {paymentService.formatAmount(
                    cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                    'USD'
                  )}
                </span>
              </div>
            </div>
            
            {/* Action buttons */}
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between'
            }}>
              {onBack && (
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
                  Back to Shopping
                </button>
              )}
              
              <button
                onClick={handleProceedToPayment}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#00F3FF',
                  color: '#000',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Proceed to Payment
              </button>
            </div>
          </>
        )}
      </div>
    );
  }
  
  // Render payment step
  if (step === 'payment' && paymentDetails) {
    return (
      <PaymentMethodSelector 
        paymentDetails={paymentDetails}
        onPaymentComplete={handlePaymentComplete}
        onBack={handleBack}
      />
    );
  }
  
  // Render confirmation step
  if (step === 'confirmation') {
    return (
      <div style={{
        maxWidth: '500px',
        margin: '0 auto',
        padding: '20px',
        textAlign: 'center'
      }}>
        <h2 style={{ 
          color: '#00F3FF',
          marginBottom: '30px'
        }}>
          Order Confirmation
        </h2>
        
        {paymentResult?.success ? (
          <div>
            <div style={{ 
              fontSize: '60px',
              marginBottom: '20px'
            }}>
              ✓
            </div>
            <h3 style={{ 
              color: '#28a745',
              marginBottom: '20px'
            }}>
              Payment Successful!
            </h3>
            <p style={{ 
              marginBottom: '30px'
            }}>
              Thank you for your order. A confirmation email has been sent to {mockUser.email}.
            </p>
            <div style={{ 
              backgroundColor: '#d4edda',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '30px'
            }}>
              <div style={{ 
                fontWeight: 'bold',
                marginBottom: '10px'
              }}>
                Transaction ID: {paymentResult.transactionId}
              </div>
              <div>
                Your order will be processed shortly.
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ 
              fontSize: '60px',
              marginBottom: '20px',
              color: '#dc3545'
            }}>
              ✗
            </div>
            <h3 style={{ 
              color: '#dc3545',
              marginBottom: '20px'
            }}>
              Payment Failed
            </h3>
            <p style={{ 
              marginBottom: '30px'
            }}>
              {paymentResult?.errorMessage || 'Your payment could not be processed.'}
            </p>
          </div>
        )}
        
        <div style={{ 
          display: 'flex',
          justifyContent: 'center',
          gap: '10px'
        }}>
          <button
            onClick={handleBack}
            style={{
              padding: '12px 24px',
              backgroundColor: '#6c757d',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Try Again
          </button>
          
          {onBack && (
            <button
              onClick={onBack}
              style={{
                padding: '12px 24px',
                backgroundColor: '#00F3FF',
                color: '#000',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Back to Store
            </button>
          )}
        </div>
      </div>
    );
  }
  
  // Default fallback
  return (
    <div style={{ 
      textAlign: 'center',
      padding: '50px'
    }}>
      <h3>Loading checkout...</h3>
    </div>
  );
};

export default Checkout;