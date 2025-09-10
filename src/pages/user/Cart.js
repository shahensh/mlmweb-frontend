import React, { useState, useMemo } from 'react';
import {
  Box,
  Container,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Button,
  Divider,
  Snackbar,
  Alert,
  TextField,
  Paper,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Add, Remove, Delete, ShoppingBag, LocalShipping, CloudQueue } from '@mui/icons-material';
import { useCart } from '../../contexts/CartContext';
import { orders } from '../../services/api';
import RazorpayPayment from '../../components/payment/RazorpayPayment';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
  const navigate = useNavigate();
  const { cart, updateQuantity, removeFromCart, clearCart } = useCart();
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [loading, setLoading] = useState(false);
  const [shippingInfo, setShippingInfo] = useState({
    address: '',
    city: '',
    state: '',
    country: 'India',
    pinCode: '',
    phone: ''
  });
  const [showShippingDialog, setShowShippingDialog] = useState(false);
  const [razorpayOrder, setRazorpayOrder] = useState(null);

  // Separate digital and physical products
  const { digitalItems, physicalItems, hasPhysicalItems, hasDigitalItems, total } = useMemo(() => {
    const digital = cart.filter(item => item.isDigital);
    const physical = cart.filter(item => !item.isDigital);
    
    return {
      digitalItems: digital,
      physicalItems: physical,
      hasPhysicalItems: physical.length > 0,
      hasDigitalItems: digital.length > 0,
      total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    };
  }, [cart]);

  const handleShippingSubmit = async () => {
    if (hasPhysicalItems && !validateShippingInfo()) {
      setSnackbar({
        open: true,
        message: 'Please fill all shipping details',
        severity: 'error'
      });
      return;
    }

    setLoading(true);
    try {
      const orderItems = cart.map(item => ({
        product: item._id,
        name: item.name,
        image: item.image,
        price: item.price,
        quantity: item.quantity,
        isDigital: item.isDigital
      }));

      const response = await orders.create({
        items: orderItems,
        totalAmount: total,
        shippingInfo: hasPhysicalItems ? shippingInfo : null
      });

      setRazorpayOrder(response.razorpayOrder);
      setShowShippingDialog(false);
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Failed to create order',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const validateShippingInfo = () => {
    if (!hasPhysicalItems) return true;
    return Object.values(shippingInfo).every(value => value.trim() !== '');
  };

  const handlePaymentSuccess = () => {
    setSnackbar({
      open: true,
      message: 'Payment successful! Order placed.',
      severity: 'success'
    });
    clearCart();
    navigate('/user/orders');
  };

  const handlePaymentError = (error) => {
    setSnackbar({
      open: true,
      message: error.message || 'Payment failed. Please try again.',
      severity: 'error'
    });
    setRazorpayOrder(null);
  };

  const renderCartItems = (items, type) => {
    if (!items.length) return null;

    return (
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          {type === 'digital' ? <CloudQueue sx={{ mr: 1 }} /> : <LocalShipping sx={{ mr: 1 }} />}
          <Typography variant="h6">
            {type === 'digital' ? 'Digital Products' : 'Physical Products'}
          </Typography>
        </Box>
        <List>
          {items.map(item => (
            <React.Fragment key={item._id}>
              <ListItem
                secondaryAction={
                  <IconButton edge="end" onClick={() => removeFromCart(item._id)}>
                    <Delete />
                  </IconButton>
                }
              >
                <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                  {item.image && (
                    <Box
                      component="img"
                      src={item.image}
                      alt={item.name}
                      sx={{ width: 50, height: 50, mr: 2, objectFit: 'cover' }}
                    />
                  )}
                  <ListItemText
                    primary={item.name}
                    secondary={
                      <>
                        ₹{item.price.toFixed(2)} x {item.quantity} = ₹{(item.price * item.quantity).toFixed(2)}
                        {item.isDigital && (
                          <Typography variant="caption" display="block" color="text.secondary">
                            {item.digitalContent?.type} • {item.digitalContent?.duration || 'Lifetime access'}
                          </Typography>
                        )}
                      </>
                    }
                  />
                  <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
                    <IconButton 
                      size="small"
                      onClick={() => updateQuantity(item._id, Math.max(1, item.quantity - 1))}
                    >
                      <Remove />
                    </IconButton>
                    <TextField
                      value={item.quantity}
                      onChange={e => {
                        const val = Math.max(1, parseInt(e.target.value) || 1);
                        updateQuantity(item._id, val);
                      }}
                      type="number"
                      size="small"
                      sx={{ width: 60, mx: 1 }}
                      inputProps={{ min: 1 }}
                    />
                    <IconButton 
                      size="small"
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    >
                      <Add />
                    </IconButton>
                  </Box>
                </Box>
              </ListItem>
              <Divider />
            </React.Fragment>
          ))}
        </List>
      </Paper>
    );
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        My Cart
      </Typography>
      {cart.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <ShoppingBag sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Your cart is empty
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/user/shopping')}
          >
            Continue Shopping
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            {renderCartItems(digitalItems, 'digital')}
            {renderCartItems(physicalItems, 'physical')}
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Order Summary
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ mb: 2 }}>
                {hasDigitalItems && (
                  <Typography variant="subtitle1" gutterBottom>
                    Digital Items: ₹{digitalItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}
                  </Typography>
                )}
                {hasPhysicalItems && (
                  <Typography variant="subtitle1" gutterBottom>
                    Physical Items: ₹{physicalItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}
                  </Typography>
                )}
                <Typography variant="subtitle1" gutterBottom>
                  Shipping: {hasPhysicalItems ? 'Free' : 'N/A'}
                </Typography>
                <Typography variant="h6" sx={{ mt: 2 }}>
                  Total: ₹{total.toFixed(2)}
                </Typography>
              </Box>
              {razorpayOrder ? (
                <RazorpayPayment
                  amount={total}
                  orderId={razorpayOrder.id}
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                  loading={loading}
                />
              ) : (
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  fullWidth
                  onClick={() => hasPhysicalItems ? setShowShippingDialog(true) : handleShippingSubmit()}
                  disabled={loading}
                >
                  {loading ? 'Processing...' : 'Proceed to Checkout'}
                </Button>
              )}
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Shipping Information Dialog - Only shown for physical products */}
      <Dialog 
        open={showShippingDialog} 
        onClose={() => setShowShippingDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Shipping Information</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                label="Address"
                fullWidth
                multiline
                rows={2}
                value={shippingInfo.address}
                onChange={(e) => setShippingInfo({ ...shippingInfo, address: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="City"
                fullWidth
                value={shippingInfo.city}
                onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="State"
                fullWidth
                value={shippingInfo.state}
                onChange={(e) => setShippingInfo({ ...shippingInfo, state: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="PIN Code"
                fullWidth
                value={shippingInfo.pinCode}
                onChange={(e) => setShippingInfo({ ...shippingInfo, pinCode: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Phone"
                fullWidth
                value={shippingInfo.phone}
                onChange={(e) => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowShippingDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleShippingSubmit} 
            variant="contained"
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Continue to Payment'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Cart; 