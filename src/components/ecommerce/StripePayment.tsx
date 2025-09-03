import React, { useState, useEffect } from 'react';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import paymentService, { PaymentDetails, PaymentResult } from './PaymentService';

// Stripe payment form props
interface StripePaymentFormProps {
  paymentDetails: PaymentDetails;
  onPaymentComplete: (result: PaymentResult) => void;
  onBack?: () => void;
}

// Stripe payment form component
const StripePaymentForm: React.FC<StripePaymentFormProps> = ({ 
  paymentDetails, 
  onPaymentComplete,
  onBack
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [disabled, setDisabled] = useState(true);
  
  // Handle card element changes
  const handleChange = (event: any) => {
    // Listen for changes in the CardElement
    // and display any errors as the customer types their card details
    setDisabled(event.empty);
    setError(event.error ? event.error.message : '');
  };
  
  // Handle form submission
  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setProcessing(true);
    
    if (!stripe || !elements) {
      // Stripe.js has not loaded yet
      return;
    }
    
    const cardElement = elements.getElement(CardElement);
    
    if (!cardElement) {
      setError('Card element not found');
      setProcessing(false);
      return;
    }
    
    try {
      // Create payment intent on the server
      const response = await fetch('http://localhost:5000/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: paymentDetails.amount * 100, // Amount in cents
          currency: paymentDetails.currency,
        }),
      });
      const { clientSecret, error: backendError } = await response.json();

      if (backendError) {
        setError(backendError.message);
        setProcessing(false);
        return;
      }

      // Confirm the payment with the card element
      const { paymentIntent, error: stripeError } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
            billing_details: {
              email: paymentDetails.customerEmail,
              name: paymentDetails.customerName,
            },
          },
        }
      );

      if (stripeError) {
        setError(stripeError.message);
        setProcessing(false);
        return;
      }

      if (paymentIntent?.status === 'succeeded') {
        const result: PaymentResult = {
          success: true,
          transactionId: paymentIntent.id,
          paymentMethod: 'stripe',
        };
        setSucceeded(true);
        setProcessing(false);
        onPaymentComplete(result);
      } else {
        setError('Payment failed or was not successful.');
        setProcessing(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
      setProcessing(false);
    }
  };
  
  return (
    <form 
      onSubmit={handleSubmit}
      style={{
        maxWidth: '400px',
        margin: '0 auto',
        padding: '20px'
      }}
    >
      <h3 style={{ 
        color: '#00F3FF',
        marginBottom: '20px'
      }}>
        Pay with Card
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
      
      <div style={{ 
        marginBottom: '20px',
        padding: '15px',
        border: '1px solid #ddd',
        borderRadius: '4px'
      }}>
        <CardElement 
          options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                  color: '#aab7c4',
                },
              },
              invalid: {
                color: '#9e2146',
              },
            },
          }}
          onChange={handleChange}
        />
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
      
      {succeeded && (
        <div style={{ 
          color: '#155724',
          marginBottom: '20px',
          padding: '10px',
          backgroundColor: '#d4edda',
          borderRadius: '4px'
        }}>
          Payment succeeded! Thank you for your purchase.
        </div>
      )}
      
      <div style={{ 
        display: 'flex',
        gap: '10px'
      }}>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            disabled={processing}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: '#6c757d',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: processing ? 'not-allowed' : 'pointer'
            }}
          >
            Back
          </button>
        )}
        
        <button
          type="submit"
          disabled={processing || disabled || succeeded}
          style={{
            flex: 2,
            padding: '12px',
            backgroundColor: '#00F3FF',
            color: '#000',
            border: 'none',
            borderRadius: '4px',
            cursor: processing || disabled || succeeded ? 'not-allowed' : 'pointer',
            fontWeight: 'bold'
          }}
        >
          {processing ? 'Processing...' : `Pay ${paymentService.formatAmount(paymentDetails.amount, paymentDetails.currency)}`}
        </button>
      </div>
    </form>
  );
};

// Stripe payment wrapper props
interface StripePaymentProps {
  paymentDetails: PaymentDetails;
  onPaymentComplete: (result: PaymentResult) => void;
  onBack?: () => void;
}

// Stripe payment wrapper component
const StripePayment: React.FC<StripePaymentProps> = ({ 
  paymentDetails, 
  onPaymentComplete,
  onBack
}) => {
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);
  
  // Initialize Stripe
  useEffect(() => {
    // In a real implementation, this would be your publishable key from environment variables
    const publishableKey = 'pk_test_XXXXXXXXXXXXXXXXXXXXXXXX'; // Replace with actual key
    setStripePromise(loadStripe(publishableKey));
  }, []);
  
  if (!stripePromise) {
    return (
      <div style={{ 
        textAlign: 'center',
        padding: '50px'
      }}>
        Loading payment processor...
      </div>
    );
  }
  
  return (
    <Elements stripe={stripePromise}>
      <StripePaymentForm 
        paymentDetails={paymentDetails}
        onPaymentComplete={onPaymentComplete}
        onBack={onBack}
      />
    </Elements>
  );
};

export default StripePayment;