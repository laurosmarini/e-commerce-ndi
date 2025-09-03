import React, { useState } from 'react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import paymentService, { PaymentDetails, PaymentResult } from './PaymentService';

// PayPal payment props
interface PayPalPaymentProps {
  paymentDetails: PaymentDetails;
  onPaymentComplete: (result: PaymentResult) => void;
  onBack?: () => void;
}

// PayPal payment component
const PayPalPayment: React.FC<PayPalPaymentProps> = ({ 
  paymentDetails, 
  onPaymentComplete,
  onBack
}) => {
  const [error, setError] = useState<string | null>(null);
  
  // Handle PayPal payment
  const handlePayPalPayment = async () => {
    try {
      // In a real implementation, this would:
      // 1. Create an order on the server
      // 2. Use PayPal SDK to process payment
      // 3. Handle approval and capture
      
      console.log('Processing PayPal payment with details:', paymentDetails);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate successful payment
      const result: PaymentResult = {
        success: true,
        transactionId: `paypal_${Date.now()}`,
        paymentMethod: 'paypal'
      };
      
      onPaymentComplete(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    }
  };
  
  return (
    <div style={{
      maxWidth: '400px',
      margin: '0 auto',
      padding: '20px'
    }}>
      <h3 style={{ 
        color: '#00F3FF',
        marginBottom: '20px',
        textAlign: 'center'
      }}>
        Pay with PayPal
      </h3>
      
      <div style={{ 
        marginBottom: '20px',
        padding: '15px',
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
      
      {error && (
        <div style={{ 
          color: '#dc3545',
          marginBottom: '20px',
          padding: '10px',
          backgroundColor: '#f8d7da',
          borderRadius: '4px'
        }}>
          {error}
        </div>
      )}
      
      <div style={{ 
        display: 'flex',
        gap: '10px',
        marginBottom: '20px'
      }}>
        {onBack && (
          <button
            onClick={onBack}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: '#6c757d',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Back
          </button>
        )}
      </div>
      
      <div style={{ 
        display: 'flex',
        justifyContent: 'center'
      }}>
        {/* PayPal Buttons */}
        <PayPalScriptProvider options={{
          "client-id": "YOUR_PAYPAL_CLIENT_ID", // Replace with actual client ID
          components: "buttons",
          currency: paymentDetails.currency.toUpperCase()
        }}>
          <PayPalButtons
            style={{ layout: "vertical" }}
            createOrder={(data, actions) => {
              return fetch('http://localhost:5000/api/paypal/create-order', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  amount: paymentDetails.amount.toString(),
                  currency: paymentDetails.currency.toUpperCase(),
                  description: paymentDetails.description,
                }),
              })
              .then(response => response.json())
              .then(order => order.orderID);
            }}
            onApprove={(data, actions) => {
              if (actions.order) {
                return actions.order.capture().then(() => {
                  // Simulate successful payment
                  const result: PaymentResult = {
                    success: true,
                    transactionId: `paypal_${data.orderID}`,
                    paymentMethod: 'paypal'
                  };
                  onPaymentComplete(result);
                });
              }
              return Promise.reject(new Error('Order capture failed'));
            }}
            onError={(err) => {
              console.error('PayPal Checkout onError', err);
              setError('Payment failed. Please try again.');
            }}
          />
        </PayPalScriptProvider>
      </div>
    </div>
  );
};

export default PayPalPayment;