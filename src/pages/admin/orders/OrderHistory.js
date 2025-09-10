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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Button,
  Grid,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { ExpandMore, LocalShipping, Payment, Receipt } from '@mui/icons-material';
import { orders } from '../../../services/api';

const statusOptions = [
  'pending',
  'processing',
  'paid',
  'shipped',
  'delivered',
  'cancelled',
];

const statusColors = {
  pending: 'warning',
  processing: 'info',
  paid: 'success',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'error',
};

const AdminOrderHistory = () => {
  const [orderList, setOrderList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching all orders for admin...');
        const data = await orders.getAllAdmin();
        console.log('Orders received:', data);
        setOrderList(data);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError(err.response?.data?.message || 'Failed to load orders. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      console.log(`Updating order ${orderId} status to ${newStatus}...`);
      const updatedOrder = await orders.updateStatus(orderId, newStatus);
      console.log('Order updated:', updatedOrder);
      setOrderList((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, status: updatedOrder.status } : order
        )
      );
      setSnackbar({ open: true, message: 'Order status updated successfully!', severity: 'success' });
    } catch (err) {
      console.error('Error updating order status:', err);
      setSnackbar({ 
        open: true, 
        message: err.response?.data?.message || 'Failed to update order status. Please try again.', 
        severity: 'error' 
      });
    }
  };

  const renderTransactionDetails = (transaction) => {
    if (!transaction) return null;

    return (
      <Box sx={{ mt: 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          Transaction Details
        </Typography>
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableBody>
              <TableRow>
                <TableCell component="th" scope="row" sx={{ width: '30%' }}>
                  Payment ID
                </TableCell>
                <TableCell>{transaction.razorpayPaymentId || 'N/A'}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">
                  Order ID
                </TableCell>
                <TableCell>{transaction.razorpayOrderId || 'N/A'}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">
                  Status
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={transaction.status}
                    color={transaction.status === 'success' ? 'success' : transaction.status === 'failed' ? 'error' : 'warning'}
                  />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">
                  Amount
                </TableCell>
                <TableCell>
                  ₹
                  {transaction.amount != null && !isNaN(transaction.amount)
                    ? Number(transaction.amount).toFixed(2)
                    : '0.00'}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">
                  Date
                </TableCell>
                <TableCell>{transaction.createdAt ? new Date(transaction.createdAt).toLocaleString() : 'N/A'}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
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
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Address
              </Typography>
              <Typography variant="body1">
                {shippingInfo.address}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Location
              </Typography>
              <Typography variant="body1">
                {shippingInfo.city}, {shippingInfo.state}
              </Typography>
              <Typography variant="body1">
                {shippingInfo.country} - {shippingInfo.pinCode}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                Contact
              </Typography>
              <Typography variant="body1">
                {shippingInfo.phone}
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      </Box>
    );
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          All Orders
        </Typography>
        <Button 
          variant="outlined" 
          startIcon={<Receipt />}
          onClick={() => window.location.reload()}
        >
          Refresh Orders
        </Button>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="40vh">
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : orderList.length === 0 ? (
        <Alert severity="info">No orders found in the system.</Alert>
      ) : (
        <Box>
          {orderList.map((order) => (
            <Card key={order._id} sx={{ mb: 3 }}>
              <CardHeader
                title={
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="h6">
                      Order #{order._id.slice(-6).toUpperCase()}
                    </Typography>
                    {order.isDigitalOrder && (
                      <Chip size="small" label="Digital Order" color="primary" variant="outlined" />
                    )}
                  </Box>
                }
                subheader={
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Placed on: {new Date(order.createdAt).toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Customer: {order.user?.firstName} {order.user?.lastName} ({order.user?.email})
                    </Typography>
                  </Box>
                }
                action={
                  <Box display="flex" alignItems="center" gap={2}>
                    <FormControl size="small" sx={{ minWidth: 150 }}>
                      <InputLabel>Status</InputLabel>
                      <Select
                        value={order.status}
                        label="Status"
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      >
                        {statusOptions.map((status) => (
                          <MenuItem key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <Chip 
                      label={order.status} 
                      color={statusColors[order.status] || 'default'}
                      icon={order.status === 'paid' ? <Payment /> : order.status === 'shipped' ? <LocalShipping /> : null}
                    />
                  </Box>
                }
              />
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>
                      Total: ₹{order.totalAmount != null && !isNaN(order.totalAmount)
                        ? Number(order.totalAmount).toFixed(2)
                        : '0.00'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Accordion 
                      expanded={expandedOrder === order._id}
                      onChange={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                    >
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
                                      Quantity: {item.quantity} | Price: ₹{item.price != null && !isNaN(item.price)
                                        ? Number(item.price).toFixed(2)
                                        : '0.00'}
                                      {item.isDigital && (
                                        <Typography variant="caption" display="block" color="text.secondary">
                                          Digital Product • {item.digitalContent?.type || 'Content'}
                                        </Typography>
                                      )}
                                    </>
                                  }
                                />
                                <Typography variant="body2" color="text.secondary">
                                  ₹{item.price != null && item.quantity != null && !isNaN(item.price * item.quantity)
                                    ? (item.price * item.quantity).toFixed(2)
                                    : '0.00'}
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
      )}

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

export default AdminOrderHistory; 