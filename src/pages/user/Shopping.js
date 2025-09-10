import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Typography,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Rating,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Badge,
  Snackbar,
  Divider,
  List,
  ListItem,
  ListItemText,
  Avatar,
} from '@mui/material';
import {
  Search as SearchIcon,
  ShoppingCart as CartIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  Star,
  LocalShipping,
  Security,
  Add,
  Remove,
  Close,
} from '@mui/icons-material';
import { products, orders } from '../../services/api';
import SocialShare from '../../components/SocialShare';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { Link } from 'react-router-dom';
import RazorpayPayment from '../../components/payment/RazorpayPayment';

const Shopping = () => {
  const { currentUser } = useAuth();
  const [productsList, setProductsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [buyNowProduct, setBuyNowProduct] = useState(null);
  const [buyNowQuantity, setBuyNowQuantity] = useState(1);
  const [buyNowDialogOpen, setBuyNowDialogOpen] = useState(false);
  const { cart, addToCart } = useCart();
  const [razorpayOrder, setRazorpayOrder] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'starter', label: 'Starter Kit' },
    { value: 'tools', label: 'Marketing Tools' },
    { value: 'training', label: 'Training' },
    { value: 'events', label: 'Events' },
    { value: 'coaching', label: 'Coaching' },
    { value: 'membership', label: 'Membership' },
    { value: 'other', label: 'Other' },
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'rating', label: 'Highest Rated' },
  ];

  useEffect(() => {
    fetchProducts();
  }, [page, selectedCategory, sortBy]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        page,
        limit: 12,
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        sort: sortBy,
        search: searchTerm || undefined,
      };
      
      const response = await products.getAll(params);
      setProductsList(response.products || response || []);
      setTotalPages(response.pagination?.total || 1);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError('Failed to load products. Please try again later.');
      setProductsList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(1);
    fetchProducts();
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setOpenDialog(true);
    setQuantity(1);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedProduct(null);
    setQuantity(1);
  };

  const handleAddToCart = (product, qty = 1) => {
    addToCart(product, qty);
    
    setSnackbar({ 
      open: true, 
      message: `🛒 ${qty} ${qty === 1 ? 'item' : 'items'} of "${product.name}" added to cart!`, 
      severity: 'success' 
    });
  };

  const handleToggleFavorite = (productId) => {
    setFavorites(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleQuantityChange = (action) => {
    if (action === 'increase') {
      setQuantity(prev => prev + 1);
    } else if (action === 'decrease' && quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    try {
      const orderItems = cart.map(item => ({
        product: item._id,
        quantity: item.quantity,
      }));
      const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      // Optionally, collect shipping info here
      const orderData = {
        items: orderItems,
        totalAmount,
        // shippingInfo: { address: '', phone: '' },
      };
      await orders.create(orderData);
      setSnackbar({ open: true, message: '✅ Order placed successfully!', severity: 'success' });
      addToCart(null, 0);
    } catch (error) {
      setSnackbar({ open: true, message: '❌ Failed to place order. Please try again.', severity: 'error' });
    }
  };

  const handleBuyNow = (product) => {
    setBuyNowProduct(product);
    setBuyNowQuantity(1);
    setBuyNowDialogOpen(true);
  };

  const handlePaymentSuccess = () => {
    setSnackbar({ open: true, message: 'Payment successful! Order placed.', severity: 'success' });
    setBuyNowDialogOpen(false);
    setBuyNowProduct(null);
    setRazorpayOrder(null);
  };

  const handlePaymentError = (error) => {
    setSnackbar({ open: true, message: error.message || 'Payment failed. Please try again.', severity: 'error' });
    setRazorpayOrder(null);
  };

  const handleBuyNowConfirm = async () => {
    if (!buyNowProduct) return;
    setPaymentLoading(true);
    try {
      const totalAmount = buyNowProduct.price * buyNowQuantity;
      const orderData = {
        items: [{ product: buyNowProduct._id, quantity: buyNowQuantity }],
        totalAmount,
      };
      const response = await orders.create(orderData);
      setRazorpayOrder(response.razorpayOrder);
      // Optionally close the dialog here or after payment
    } catch (error) {
      setSnackbar({ open: true, message: '❌ Failed to place order. Please try again.', severity: 'error' });
    }
    setPaymentLoading(false);
  };

  const ProductDialog = ({ product, open, onClose }) => {
    if (!product) return null;

    return (
      <Dialog 
        open={open} 
        onClose={onClose}
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2 }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5" fontWeight="bold">
              {product.name}
            </Typography>
            <IconButton onClick={onClose}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <CardMedia
                component="img"
                height="400"
                image={product.image || 'https://via.placeholder.com/400'}
                alt={product.name}
                sx={{ borderRadius: 2, objectFit: 'cover' }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h4" color="primary" fontWeight="bold" gutterBottom>
                  ₹{product.price}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Rating value={product.rating || 0} readOnly />
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                    ({product.reviews?.length || 0} reviews)
                  </Typography>
                </Box>
                <Chip 
                  label={categories.find(c => c.value === product.category)?.label || product.category}
                  color="primary"
                  variant="outlined"
                  sx={{ mb: 2 }}
                />
              </Box>

              <Typography variant="body1" sx={{ mb: 3 }}>
                {product.description}
              </Typography>

              {product.features && product.features.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Features
                  </Typography>
                  <List dense>
                    {product.features.map((feature, index) => (
                      <ListItem key={index} sx={{ py: 0.5 }}>
                        <ListItemText primary={`• ${feature}`} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}

              <Box sx={{ mb: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocalShipping sx={{ mr: 1, color: 'primary.main' }} />
                      <Typography variant="body2">
                        {product.shipping || 'Free shipping'}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Security sx={{ mr: 1, color: 'primary.main' }} />
                      <Typography variant="body2">
                        {product.warranty || '30 days warranty'}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Stock: {product.stock} units
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Commission: {product.commission || 0}%
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="body1" sx={{ mr: 2 }}>
                  Quantity:
                </Typography>
                <IconButton 
                  onClick={() => handleQuantityChange('decrease')}
                  disabled={quantity <= 1}
                >
                  <Remove />
                </IconButton>
                <Typography variant="h6" sx={{ mx: 2, minWidth: 30, textAlign: 'center' }}>
                  {quantity}
                </Typography>
                <IconButton onClick={() => handleQuantityChange('increase')}>
                  <Add />
                </IconButton>
              </Box>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<CartIcon />}
                  onClick={() => handleAddToCart(product, quantity)}
                  fullWidth
                  disabled={product.stock <= 0}
                >
                  {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </Button>
                <IconButton
                  onClick={() => handleToggleFavorite(product._id)}
                  color={favorites.includes(product._id) ? 'error' : 'default'}
                >
                  {favorites.includes(product._id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                </IconButton>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>
    );
  };

  if (loading && productsList.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          MLM Store
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Discover amazing products to boost your MLM business
        </Typography>
      </Box>

      {/* Search and Filter Section */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setPage(1);
                }}
                label="Category"
              >
                {categories.map((category) => (
                  <MenuItem key={category.value} value={category.value}>
                    {category.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Sort By</InputLabel>
              <Select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                label="Sort By"
              >
                {sortOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleSearch}
            >
              Search
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Cart Badge */}
      {getCartItemCount() > 0 && (
        <Box sx={{ mb: 3 }}>
          <Alert severity="info">
            <Typography variant="body2">
              You have {getCartItemCount()} item{getCartItemCount() !== 1 ? 's' : ''} in your cart
            </Typography>
          </Alert>
          <Button
            variant="contained"
            color="primary"
            size="large"
            sx={{ mt: 2 }}
            onClick={handleCheckout}
            disabled={cart.length === 0}
          >
            Checkout
          </Button>
        </Box>
      )}

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Products Grid */}
      <Grid container spacing={3}>
        {productsList.map((product) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  transition: 'transform 0.2s ease-in-out',
                  cursor: 'pointer',
                  boxShadow: 3,
                },
              }}
              onClick={() => handleProductClick(product)}
            >
              <Box sx={{ position: 'relative' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={product.image || 'https://via.placeholder.com/200'}
                  alt={product.name}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    display: 'flex',
                    gap: 1,
                  }}
                >
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFavorite(product._id);
                    }}
                    sx={{ bgcolor: 'rgba(255,255,255,0.9)' }}
                  >
                    {favorites.includes(product._id) ? (
                      <FavoriteIcon color="error" />
                    ) : (
                      <FavoriteBorderIcon />
                    )}
                  </IconButton>
                </Box>
                {product.stock <= 0 && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      bgcolor: 'rgba(0,0,0,0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography variant="h6" color="white" fontWeight="bold">
                      Out of Stock
                    </Typography>
                  </Box>
                )}
              </Box>
              
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography gutterBottom variant="h6" component="h2" noWrap>
                  {product.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {product.description.length > 100 
                    ? `${product.description.substring(0, 100)}...` 
                    : product.description
                  }
                </Typography>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Rating value={product.rating || 0} readOnly size="small" />
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                    ({product.reviews?.length || 0})
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="h6" color="primary" fontWeight="bold">
                    ₹{product.price}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Stock: {product.stock}
                  </Typography>
                </Box>
                
                <Chip 
                  label={categories.find(c => c.value === product.category)?.label || product.category}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              </CardContent>
              
              <CardActions sx={{ p: 2, pt: 0, display: 'flex', gap: 1 }}>
                <Button
                  size="small"
                  variant="contained"
                  color="primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBuyNow(product);
                  }}
                  disabled={product.stock <= 0}
                  fullWidth
                >
                  Buy Now
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddToCart(product);
                  }}
                  disabled={product.stock <= 0}
                  fullWidth
                >
                  Add to Cart
                </Button>
                <span onClick={e => e.stopPropagation()}>
                  <SocialShare
                    title={product.name}
                    description={product.description}
                    url={`${window.location.origin}/product/${product._id}`}
                  />
                </span>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Empty State */}
      {!loading && productsList.length === 0 && (
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No products found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {searchTerm || selectedCategory !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'No products available at the moment'
            }
          </Typography>
        </Box>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(e, value) => setPage(value)}
            color="primary"
          />
        </Box>
      )}

      {/* Product Dialog */}
      <ProductDialog 
        product={selectedProduct} 
        open={openDialog} 
        onClose={handleCloseDialog}
      />

      {/* Buy Now Dialog */}
      <Dialog open={buyNowDialogOpen} onClose={() => setBuyNowDialogOpen(false)}>
        <DialogTitle>Confirm Purchase</DialogTitle>
        <DialogContent>
          {buyNowProduct && (
            <Box>
              <Typography variant="h6">{buyNowProduct.name}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Price: ₹{buyNowProduct.price}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="body1" sx={{ mr: 2 }}>
                  Quantity:
                </Typography>
                <IconButton onClick={() => setBuyNowQuantity(q => Math.max(1, q - 1))}>
                  <Remove />
                </IconButton>
                <Typography variant="h6" sx={{ mx: 2 }}>{buyNowQuantity}</Typography>
                <IconButton onClick={() => setBuyNowQuantity(q => q + 1)}>
                  <Add />
                </IconButton>
              </Box>
              <Typography variant="subtitle1" fontWeight="bold">
                Total: ₹{(buyNowProduct.price * buyNowQuantity).toFixed(2)}
              </Typography>
              {razorpayOrder && (
                <Box sx={{ mt: 3 }}>
                  <RazorpayPayment
                    amount={razorpayOrder.amount / 100}
                    orderId={razorpayOrder.id}
                    onSuccess={handlePaymentSuccess}
                    onError={handlePaymentError}
                    loading={paymentLoading}
                    buttonText="Pay Now"
                  />
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBuyNowDialogOpen(false)}>Cancel</Button>
          {!razorpayOrder && (
            <Button onClick={handleBuyNowConfirm} variant="contained" color="primary" disabled={paymentLoading}>
              Confirm & Buy
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Floating View Cart button */}
      <Link to="/cart" style={{ textDecoration: 'none' }}>
        <Box sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1200 }}>
          <Badge badgeContent={cart.reduce((t, i) => t + i.quantity, 0)} color="primary">
            <Button variant="contained" color="primary" size="large" startIcon={<CartIcon />}>
              View Cart
            </Button>
          </Badge>
        </Box>
      </Link>
    </Container>
  );
};

export default Shopping; 