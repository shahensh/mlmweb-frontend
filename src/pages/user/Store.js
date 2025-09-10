import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Chip,
  CircularProgress,
  Alert,
  Container,
  Tabs,
  Tab,
  Divider,
  IconButton,
  useTheme,
} from '@mui/material';
import {
  ShoppingCart as CartIcon,
  School as CourseIcon,
  Videocam as WebinarIcon,
  Person as CoachingIcon,
  Build as ToolsIcon,
  Inventory as KitsIcon,
  LocalShipping as PhysicalIcon,
} from '@mui/icons-material';
import { products as productsApi } from '../../services/api';
import { useCart } from '../../contexts/CartContext';

const CATEGORY_ICONS = {
  courses: <CourseIcon />,
  webinars: <WebinarIcon />,
  coaching: <CoachingIcon />,
  marketing_tools: <ToolsIcon />,
  kits: <KitsIcon />,
  physical_products: <PhysicalIcon />,
};

const CATEGORY_LABELS = {
  courses: 'Courses',
  webinars: 'Webinars',
  coaching: 'Coaching',
  marketing_tools: 'Marketing Tools',
  kits: 'Kits',
  physical_products: 'Physical Products',
  other: 'Other Products'
};

// Only show physical product categories
const PHYSICAL_CATEGORIES = ['physical_products', 'kits'];

const Store = () => {
  const theme = useTheme();
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productsApi.getAll();
      setProducts(data);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to load products. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product);
  };

  // Only show physical products
  const filteredProducts = products.filter(product => PHYSICAL_CATEGORIES.includes(product.category));

  // Only show physical categories in tabs
  const categories = ['all', ...PHYSICAL_CATEGORIES.filter(cat => products.some(p => p.category === cat))];

  if (loading) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Store
      </Typography>

      <Tabs
        value={selectedCategory}
        onChange={(e, newValue) => setSelectedCategory(newValue)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 3 }}
      >
        <Tab 
          label="All Products" 
          value="all"
          icon={<CartIcon />}
          iconPosition="start"
        />
        {categories.filter(cat => cat !== 'all').map((category) => (
          <Tab
            key={category}
            label={CATEGORY_LABELS[category]}
            value={category}
            icon={CATEGORY_ICONS[category]}
            iconPosition="start"
          />
        ))}
      </Tabs>

      {filteredProducts.length === 0 ? (
        <Alert severity="info">No products found in this category.</Alert>
      ) : (
        <Grid container spacing={3}>
          {filteredProducts.map((product) => (
            <Grid item xs={12} sm={6} md={4} key={product._id}>
              <Card 
                elevation={3}
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)'
                  }
                }}
              >
                <CardMedia
                  component="img"
                  height="200"
                  image={product.image}
                  alt={product.name}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                    <Typography gutterBottom variant="h6" component="div">
                      {product.name}
                    </Typography>
                    <Chip
                      size="small"
                      label={product.isDigital ? 'Digital' : 'Physical'}
                      color={product.isDigital ? 'primary' : 'default'}
                      variant="outlined"
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {product.description}
                  </Typography>
                  {product.isDigital && product.digitalContent && (
                    <Box mb={2}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {product.digitalContent.type.charAt(0).toUpperCase() + product.digitalContent.type.slice(1)}
                        {product.digitalContent.duration && ` • ${product.digitalContent.duration}`}
                      </Typography>
                    </Box>
                  )}
                  <Divider sx={{ my: 1 }} />
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" color="primary">
                      ₹{product.price.toFixed(2)}
                    </Typography>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => handleAddToCart(product)}
                      startIcon={<CartIcon />}
                    >
                      Add to Cart
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default Store; 