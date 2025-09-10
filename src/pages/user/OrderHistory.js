import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  Grid,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { ExpandMore, LocalShipping, Payment } from '@mui/icons-material';
import { orders } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const statusColors = {
  pending: 'warning',
  processing: 'info',
  paid: 'success',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'error',
};

const OrderHistory = () => {
  const [orderList, setOrderList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching user orders...');
        const data = await orders.getUserOrders();
        console.log('Orders received:', data);
        setOrderList(data);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError(err.response?.data?.message || 'Failed to load orders. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      fetchOrders();
    } else {
      setLoading(false);
      setOrderList([]);
    }
  }, [currentUser]);

  const renderTransactionDetails = (transaction) => {
    if (!transaction) return null;

    return (
      <Box sx={{ mt: 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          Transaction Details
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Payment ID
              </Typography>
              <Typography variant="body1">
                {transaction.razorpayPaymentId || 'N/A'}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Order ID
              </Typography>
              <Typography variant="body1">
                {transaction.razorpayOrderId || 'N/A'}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Status
              </Typography>
              <Chip
                size="small"
                label={transaction.status}
                color={transaction.status === 'success' ? 'success' : transaction.status === 'failed' ? 'error' : 'warning'}
              />
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Amount
              </Typography>
              <Typography variant="body1">
                ₹{typeof transaction.amount === 'number' ? transaction.amount.toFixed(2) : 'N/A'}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Date
              </Typography>
              <Typography variant="body1">
                {transaction.createdAt ? new Date(transaction.createdAt).toLocaleString() : 'N/A'}
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    );
  };

  const renderShippingInfo = (shippingInfo) => {
    if (!shippingInfo) return null;

    return (
      <Box sx={{ mt: 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          Shipping Details
        </Typography>
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="body2">
            {shippingInfo.address}
          </Typography>
          <Typography variant="body2">
            {shippingInfo.city}, {shippingInfo.state}
          </Typography>
          <Typography variant="body2">
            {shippingInfo.country} - {shippingInfo.pinCode}
          </Typography>
          <Typography variant="body2">
            Phone: {shippingInfo.phone}
          </Typography>
        </Paper>
      </Box>
    );
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="40vh">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  if (!orderList || orderList.length === 0) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          My Orders
        </Typography>
        <Alert severity="info">You haven't placed any orders yet.</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        My Orders
      </Typography>
      <Box>
        {orderList.map((order) => (
          <Card key={order._id} sx={{ mb: 3 }}>
            <CardHeader
              title={`Order #${order._id.slice(-6).toUpperCase()}`}
              subheader={new Date(order.createdAt).toLocaleString()}
              action={
                <Chip 
                  label={order.status} 
                  color={statusColors[order.status] || 'default'}
                  icon={order.status === 'paid' ? <Payment /> : order.status === 'shipped' ? <LocalShipping /> : null}
                />
              }
            />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Total: ₹{typeof order.totalAmount === 'number' ? order.totalAmount.toFixed(2) : '0.00'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Typography>Order Items ({order.items.length})</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <List disablePadding>
                        {order.items.map((item, index) => (
                          <React.Fragment key={item.product?._id || item._id}>
                            <ListItem>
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
                                    Quantity: {item.quantity} | Price: ₹{typeof item.price === 'number' ? item.price.toFixed(2) : '0.00'}
                                    {item.isDigital && (
                                      <Typography variant="caption" display="block" color="text.secondary">
                                        Digital Product • {item.digitalContent?.type || 'Content'}
                                      </Typography>
                                    )}
                                  </>
                                }
                              />
                              <Typography variant="body2" color="text.secondary">
                                ₹{typeof item.price === 'number' && typeof item.quantity === 'number' ? (item.price * item.quantity).toFixed(2) : '0.00'}
                              </Typography>
                            </ListItem>
                            {index < order.items.length - 1 && <Divider />}
                          </React.Fragment>
                        ))}
                      </List>
                    </AccordionDetails>
                  </Accordion>
                </Grid>
                <Grid item xs={12}>
                  {renderTransactionDetails(order.transaction)}
                </Grid>
                {!order.isDigitalOrder && (
                  <Grid item xs={12}>
                    {renderShippingInfo(order.shippingInfo)}
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Container>
  );
};

export default OrderHistory; 