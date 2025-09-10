import React from 'react';
import { Button, CircularProgress } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';

const loadRazorpay = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

const RazorpayPayment = ({ 
  amount, 
  orderId, 
  onSuccess, 
  onError, 
  disabled = false,
  loading = false,
  buttonText = 'Pay Now'
}) => {
  const { currentUser } = useAuth();

  const handlePayment = async () => {
    const res = await loadRazorpay();

    if (!res) {
      alert('Razorpay SDK failed to load');
      return;
    }

    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY_ID,
      amount: amount * 100, // amount in paisa
      currency: 'INR',
      name: 'MLM Web',
      description: 'Product Purchase',
      order_id: orderId,
      handler: async (response) => {
        try {
          const result = await fetch('/api/orders/verify-payment', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });

          const data = await result.json();
          
          if (result.ok) {
            onSuccess?.(data);
          } else {
            onError?.(data);
          }
        } catch (err) {
          onError?.(err);
        }
      },
      prefill: {
        name: currentUser?.firstName + ' ' + currentUser?.lastName,
        email: currentUser?.email,
        contact: currentUser?.phone,
      },
      theme: {
        color: '#556cd6',
      },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  };

  return (
    <Button
      variant="contained"
      color="primary"
      onClick={handlePayment}
      disabled={disabled || loading}
      fullWidth
    >
      {loading ? <CircularProgress size={24} /> : buttonText}
    </Button>
  );
};

export default RazorpayPayment; 