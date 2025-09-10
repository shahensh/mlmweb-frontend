import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  InputAdornment,
  Rating,
  Container,
  Paper,
  Fade,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  ListItemIcon,
  Alert,
  Snackbar,
  CircularProgress,
  Switch,
  FormControlLabel,
  Divider,
  List,
  ListItem,
  ListItemText,
  Fab,
  Tooltip,
} from '@mui/material';
import {
  ShoppingCart,
  Favorite,
  FavoriteBorder,
  Add,
  Remove,
  Search,
  LocalShipping,
  Security,
  Star,
  FilterList,
  Sort,
  Add as AddIcon,
  Edit,
  Delete,
  Visibility,
  VisibilityOff,
  Category,
  AttachMoney,
  Inventory,
  Description,
  Image,
  Tag,
  Percent,
  MoreVert,
  School,
  Videocam,
  Person,
  Build,
} from '@mui/icons-material';
import { products } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';

const Store = () => {
  const { currentUser, logout } = useAuth();
  const [productsList, setProductsList] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [filterCategory, setFilterCategory] = useState('all');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [anchorEl, setAnchorEl] = useState(null);
  
  // Use refs for form data to prevent re-renders
  const formRef = useRef({
    name: '',
    description: '',
    price: '',
    image: '',
    category: '',
    isDigital: false,
    digitalContent: {
      type: '',
      accessLink: '',
      duration: ''
    },
    requiresShipping: false,
    shippingInfo: {
      weight: '',
      dimensions: {
        length: '',
        width: '',
        height: ''
      },
      shippingClass: 'standard'
    },
    features: [''],
    warranty: '30 days',
    commission: '',
    tags: [''],
    isActive: true,
  });

  // State for form display (only updates when needed)
  const [formDisplay, setFormDisplay] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category: '',
    isDigital: false,
    digitalContent: {
      type: '',
      accessLink: '',
      duration: ''
    },
    requiresShipping: false,
    shippingInfo: {
      weight: '',
      dimensions: {
        length: '',
        width: '',
        height: ''
      },
      shippingClass: 'standard'
    },
    features: [''],
    warranty: '30 days',
    commission: '',
    tags: [''],
    isActive: true,
  });

  // Debounced update function to prevent excessive re-renders
  const updateFormDisplay = useCallback((field, value) => {
    formRef.current[field] = value;
    // Only update display state occasionally to prevent re-renders
    if (field === 'name' || field === 'description' || field === 'price') {
      setFormDisplay(prev => ({ ...prev, [field]: value }));
    }
  }, []);

  const categories = [
    { value: 'courses', label: 'Courses', icon: <School /> },
    { value: 'webinars', label: 'Webinars', icon: <Videocam /> },
    { value: 'coaching', label: 'Coaching', icon: <Person /> },
    { value: 'marketing_tools', label: 'Marketing Tools', icon: <Build /> },
    { value: 'kits', label: 'Kits', icon: <Inventory /> },
    { value: 'physical_products', label: 'Physical Products', icon: <LocalShipping /> },
    { value: 'other', label: 'Other', icon: <Category /> }
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  // Debug authentication
  useEffect(() => {
    console.log('Current user:', currentUser);
    console.log('User role:', currentUser?.role);
    console.log('Is admin:', currentUser?.role === 'admin');
  }, [currentUser]);

  // Test API connection
  useEffect(() => {
    const testConnection = async () => {
      try {
        await products.getAllAdmin();
        console.log('✅ API connection successful');
      } catch (error) {
        console.error('❌ API connection failed:', error);
        setSnackbar({ 
          open: true, 
          message: '❌ Cannot connect to server. Please check if server is running.', 
          severity: 'error' 
        });
      }
    };
    
    testConnection();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await products.getAllAdmin();
      setProductsList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching products:', err);
      setSnackbar({ open: true, message: 'Failed to load products', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (productData) => {
    try {
      setLoading(true);
      console.log('Submitting product data:', productData);
      
      // Validate required fields
      if (!productData.name || !productData.description || !productData.price || !productData.image || !productData.category) {
        throw new Error('Please fill in all required fields (Name, Description, Price, Image, Category)');
      }

      // Set isDigital based on category
      const isDigital = ['courses', 'webinars', 'coaching', 'marketing_tools'].includes(productData.category);
      
      // Add digital content if it's a digital product
      if (isDigital) {
        productData.isDigital = true;
        productData.digitalContent = {
          type: productData.category === 'marketing_tools' ? 'tool' : productData.category.slice(0, -1), // remove 's' from end
          accessLink: productData.accessLink || '',
          duration: productData.duration || ''
        };
        productData.stock = -1; // Unlimited for digital products
      } else {
        productData.isDigital = false;
        productData.requiresShipping = true;
      }
      
      const response = await products.create(productData);
      console.log('Product created successfully:', response);
      
      setSnackbar({ 
        open: true, 
        message: `✅ Product "${productData.name}" saved successfully to database!`, 
        severity: 'success' 
      });
      
      setOpenAddDialog(false);
      
      // Reset form refs
      formRef.current = {
        name: '',
        description: '',
        price: '',
        image: '',
        category: '',
        isDigital: false,
        digitalContent: {
          type: '',
          accessLink: '',
          duration: ''
        },
        requiresShipping: false,
        shippingInfo: {
          weight: '',
          dimensions: {
            length: '',
            width: '',
            height: ''
          },
          shippingClass: 'standard'
        },
        features: [''],
        warranty: '30 days',
        commission: '',
        tags: [''],
        isActive: true,
      };
      
      // Refresh product list
      fetchProducts();
      
    } catch (err) {
      console.error('Error creating product:', err);
      setSnackbar({ 
        open: true, 
        message: err.message || 'Failed to create product', 
        severity: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProduct = async (productId, productData) => {
    try {
      setLoading(true);
      const response = await products.update(productId, productData);
      setOpenDialog(false);
      setSelectedProduct(null);
      setSnackbar({ 
        open: true, 
        message: `✅ Product "${productData.name || 'updated'}" modified successfully!`, 
        severity: 'success' 
      });
      fetchProducts();
    } catch (err) {
      console.error('Error updating product:', err);
      setSnackbar({ 
        open: true, 
        message: `❌ ${err.response?.data?.message || 'Failed to update product'}`, 
        severity: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      try {
        setLoading(true);
        await products.delete(productId);
        setAnchorEl(null);
        setSnackbar({ 
          open: true, 
          message: '✅ Product deleted successfully from database!', 
          severity: 'success' 
        });
        fetchProducts();
      } catch (err) {
        console.error('Error deleting product:', err);
        setSnackbar({ 
          open: true, 
          message: `❌ ${err.response?.data?.message || 'Failed to delete product'}`, 
          severity: 'error' 
        });
      } finally {
        setLoading(false);
      }
    }
  };

  const handleToggleActive = async (product) => {
    try {
      await handleUpdateProduct(product._id, { isActive: !product.isActive });
    } catch (err) {
      console.error('Error toggling product status:', err);
    }
  };

  const handleFeatureChange = useCallback((index, value) => {
    formRef.current.features[index] = value;
    if (index === formRef.current.features.length - 1 && value.trim() !== '') {
      formRef.current.features.push('');
    }
  }, []);

  const handleTagChange = useCallback((index, value) => {
    formRef.current.tags[index] = value;
    if (index === formRef.current.tags.length - 1 && value.trim() !== '') {
      formRef.current.tags.push('');
    }
  }, []);

  const handleInputChange = useCallback((field, value) => {
    formRef.current[field] = value;
  }, []);

  const filteredProducts = productsList
    .filter(product =>
      (product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (filterCategory === 'all' || product.category === filterCategory)
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'stock':
          return b.stock - a.stock;
        case 'newest':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

  const AddProductDialog = React.memo(() => {
    // Create refs for each input field
    const nameRef = useRef('');
    const descriptionRef = useRef('');
    const priceRef = useRef('');
    const imageRef = useRef('');
    const categoryRef = useRef('');
    const stockRef = useRef('');
    const commissionRef = useRef('');
    const shippingRef = useRef('Free shipping');
    const warrantyRef = useRef('30 days');
    const isActiveRef = useRef(true);

    const handleSubmit = () => {
      // Collect all form data from refs
      const productData = {
        name: nameRef.current,
        description: descriptionRef.current,
        price: parseFloat(priceRef.current) || 0,
        image: imageRef.current,
        category: categoryRef.current,
        stock: parseInt(stockRef.current) || 0,
        commission: parseFloat(commissionRef.current) || 0,
        features: formRef.current.features.filter(f => f.trim() !== ''),
        tags: formRef.current.tags.filter(t => t.trim() !== ''),
        shipping: shippingRef.current,
        warranty: warrantyRef.current,
        isActive: isActiveRef.current,
      };

      handleAddProduct(productData);
    };

    return (
      <Dialog 
        open={openAddDialog} 
        onClose={() => setOpenAddDialog(false)}
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2 }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h6" fontWeight="bold">
            Add New Product
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Product Name"
                defaultValue=""
                onChange={(e) => {
                  nameRef.current = e.target.value;
                  console.log('Name changed:', e.target.value);
                }}
                required
                autoFocus
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Category</InputLabel>
                <Select
                  defaultValue=""
                  onChange={(e) => {
                    categoryRef.current = e.target.value;
                    console.log('Category changed:', e.target.value);
                  }}
                  label="Category"
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Price (₹)"
                type="number"
                defaultValue=""
                onChange={(e) => {
                  priceRef.current = e.target.value;
                  console.log('Price changed:', e.target.value);
                }}
                required
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Stock Quantity"
                type="number"
                defaultValue=""
                onChange={(e) => {
                  stockRef.current = e.target.value;
                  console.log('Stock changed:', e.target.value);
                }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Inventory /></InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Commission (%)"
                type="number"
                defaultValue=""
                onChange={(e) => {
                  commissionRef.current = e.target.value;
                  console.log('Commission changed:', e.target.value);
                }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Percent /></InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Image URL"
                defaultValue=""
                onChange={(e) => {
                  imageRef.current = e.target.value;
                  console.log('Image changed:', e.target.value);
                }}
                required
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Image /></InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                defaultValue=""
                onChange={(e) => {
                  descriptionRef.current = e.target.value;
                  console.log('Description changed:', e.target.value);
                }}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Shipping Info"
                defaultValue="Free shipping"
                onChange={(e) => {
                  shippingRef.current = e.target.value;
                  console.log('Shipping changed:', e.target.value);
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Warranty"
                defaultValue="30 days"
                onChange={(e) => {
                  warrantyRef.current = e.target.value;
                  console.log('Warranty changed:', e.target.value);
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Features (one per line)
              </Typography>
              {formRef.current.features.map((feature, index) => (
                <TextField
                  key={index}
                  fullWidth
                  size="small"
                  defaultValue={feature}
                  onChange={(e) => handleFeatureChange(index, e.target.value)}
                  sx={{ mb: 1 }}
                  placeholder={`Feature ${index + 1}`}
                />
              ))}
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Tags (one per line)
              </Typography>
              {formRef.current.tags.map((tag, index) => (
                <TextField
                  key={index}
                  fullWidth
                  size="small"
                  defaultValue={tag}
                  onChange={(e) => handleTagChange(index, e.target.value)}
                  sx={{ mb: 1 }}
                  placeholder={`Tag ${index + 1}`}
                />
              ))}
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    defaultChecked={true}
                    onChange={(e) => {
                      isActiveRef.current = e.target.checked;
                      console.log('Active changed:', e.target.checked);
                    }}
                  />
                }
                label="Active Product"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpenAddDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained" 
            disabled={loading}
          >
            {loading ? <CircularProgress size={20} /> : 'Add Product'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  });

  const ProductDialog = ({ product, open, onClose }) => {
    const [formData, setFormData] = useState(product || {
      name: '',
      description: '',
      price: '',
      image: '',
      category: '',
      isDigital: false,
      digitalContent: {
        type: '',
        accessLink: '',
        duration: ''
      },
      requiresShipping: false,
      shippingInfo: {
        weight: '',
        dimensions: {
          length: '',
          width: '',
          height: ''
        },
        shippingClass: 'standard'
      },
      features: [''],
      warranty: '30 days',
      commission: '',
      tags: [''],
      isActive: true
    });

    const isDigital = ['courses', 'webinars', 'coaching', 'marketing_tools'].includes(formData.category);

    const handleSubmit = (e) => {
      e.preventDefault();
      if (product) {
        handleUpdateProduct(product._id, formData);
      } else {
        handleAddProduct(formData);
      }
      onClose();
    };

    return (
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {product ? 'Edit Product' : 'Add New Product'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Product Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={formData.category}
                    label="Category"
                    onChange={(e) => {
                      const newCategory = e.target.value;
                      const isDigital = ['courses', 'webinars', 'coaching', 'marketing_tools'].includes(newCategory);
                      setFormData({
                        ...formData,
                        category: newCategory,
                        isDigital,
                        digitalContent: isDigital ? {
                          type: newCategory === 'marketing_tools' ? 'tool' : newCategory.slice(0, -1),
                          accessLink: '',
                          duration: ''
                        } : null,
                        requiresShipping: !isDigital,
                        stock: isDigital ? -1 : formData.stock
                      });
                    }}
                  >
                    {categories.map((category) => (
                      <MenuItem key={category.value} value={category.value}>
                        <ListItemIcon>
                          {category.icon}
                        </ListItemIcon>
                        <ListItemText>{category.label}</ListItemText>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Image URL"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  required
                />
              </Grid>

              {/* Digital Content Fields */}
              {isDigital && (
                <>
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" gutterBottom>
                      Digital Content Details
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Access Link"
                      value={formData.digitalContent?.accessLink || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        digitalContent: {
                          ...formData.digitalContent,
                          accessLink: e.target.value
                        }
                      })}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Duration"
                      value={formData.digitalContent?.duration || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        digitalContent: {
                          ...formData.digitalContent,
                          duration: e.target.value
                        }
                      })}
                      required={['course', 'coaching', 'webinar'].includes(formData.digitalContent?.type)}
                      helperText="e.g., '2 hours' or '4 weeks'"
                    />
                  </Grid>
                </>
              )}

              {/* Physical Product Fields */}
              {!isDigital && (
                <>
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" gutterBottom>
                      Shipping Details
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Weight (kg)"
                      type="number"
                      value={formData.shippingInfo?.weight || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        shippingInfo: {
                          ...formData.shippingInfo,
                          weight: e.target.value
                        }
                      })}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <InputLabel>Shipping Class</InputLabel>
                      <Select
                        value={formData.shippingInfo?.shippingClass || 'standard'}
                        label="Shipping Class"
                        onChange={(e) => setFormData({
                          ...formData,
                          shippingInfo: {
                            ...formData.shippingInfo,
                            shippingClass: e.target.value
                          }
                        })}
                      >
                        <MenuItem value="standard">Standard</MenuItem>
                        <MenuItem value="express">Express</MenuItem>
                        <MenuItem value="free">Free</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" gutterBottom>
                      Dimensions
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={4}>
                        <TextField
                          fullWidth
                          label="Length (cm)"
                          type="number"
                          value={formData.shippingInfo?.dimensions?.length || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            shippingInfo: {
                              ...formData.shippingInfo,
                              dimensions: {
                                ...formData.shippingInfo?.dimensions,
                                length: e.target.value
                              }
                            }
                          })}
                        />
                      </Grid>
                      <Grid item xs={4}>
                        <TextField
                          fullWidth
                          label="Width (cm)"
                          type="number"
                          value={formData.shippingInfo?.dimensions?.width || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            shippingInfo: {
                              ...formData.shippingInfo,
                              dimensions: {
                                ...formData.shippingInfo?.dimensions,
                                width: e.target.value
                              }
                            }
                          })}
                        />
                      </Grid>
                      <Grid item xs={4}>
                        <TextField
                          fullWidth
                          label="Height (cm)"
                          type="number"
                          value={formData.shippingInfo?.dimensions?.height || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            shippingInfo: {
                              ...formData.shippingInfo,
                              dimensions: {
                                ...formData.shippingInfo?.dimensions,
                                height: e.target.value
                              }
                            }
                          })}
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                </>
              )}

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    />
                  }
                  label="Active"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="contained" color="primary">
              {product ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    );
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Store Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your MLM products and inventory
          </Typography>
        </Box>
        <Button
          variant="outlined"
          color="error"
          onClick={logout}
          sx={{ minWidth: 120 }}
        >
          Logout & Refresh Token
        </Button>
      </Box>

      {/* Controls */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                label="Category"
              >
                <MenuItem value="all">All Categories</MenuItem>
                {categories.map((cat) => (
                  <MenuItem key={cat.value} value={cat.value}>
                    {cat.label}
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
                onChange={(e) => setSortBy(e.target.value)}
                label="Sort By"
              >
                <MenuItem value="newest">Newest First</MenuItem>
                <MenuItem value="price-low">Price: Low to High</MenuItem>
                <MenuItem value="price-high">Price: High to Low</MenuItem>
                <MenuItem value="rating">Rating</MenuItem>
                <MenuItem value="stock">Stock</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenAddDialog(true)}
            >
              Add Product
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Products Grid */}
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredProducts.map((product) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
              <Card
                sx={{
                  height: 460,
                  minHeight: 300,
                  width: 300,
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    transition: 'transform 0.2s ease-in-out',
                    boxShadow: 3,
                  },
                }}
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
                    <Chip
                      label={product.isActive ? 'Active' : 'Inactive'}
                      color={product.isActive ? 'success' : 'default'}
                      size="small"
                    />
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAnchorEl(e.currentTarget);
                        setSelectedProduct(product);
                      }}
                    >
                      <MoreVert />
                    </IconButton>
                  </Box>
                </Box>
                
                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 180 }}>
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
                
                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button
                    size="small"
                    startIcon={<Edit />}
                    onClick={() => {
                      setSelectedProduct(product);
                      setOpenDialog(true);
                    }}
                    fullWidth
                  >
                    Edit
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Empty State */}
      {!loading && filteredProducts.length === 0 && (
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No products found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {searchQuery || filterCategory !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'Add your first product to get started'
            }
          </Typography>
        </Box>
      )}

      {/* Add Product Dialog */}
      <AddProductDialog />

      {/* Edit Product Dialog */}
      <ProductDialog 
        product={selectedProduct} 
        open={openDialog} 
        onClose={() => {
          setOpenDialog(false);
          setSelectedProduct(null);
        }} 
      />

      {/* Product Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => {
          handleToggleActive(selectedProduct);
          setAnchorEl(null);
        }}>
          <ListItemIcon>
            {selectedProduct?.isActive ? <VisibilityOff /> : <Visibility />}
          </ListItemIcon>
          {selectedProduct?.isActive ? 'Deactivate' : 'Activate'}
        </MenuItem>
        <MenuItem onClick={() => {
          setOpenDialog(true);
          setAnchorEl(null);
        }}>
          <ListItemIcon>
            <Edit />
          </ListItemIcon>
          Edit
        </MenuItem>
        <Divider />
        <MenuItem 
          onClick={() => handleDeleteProduct(selectedProduct?._id)}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon>
            <Delete sx={{ color: 'error.main' }} />
          </ListItemIcon>
          Delete
        </MenuItem>
      </Menu>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Floating Action Button */}
      <Tooltip title="Add New Product">
        <Fab
          color="primary"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => setOpenAddDialog(true)}
        >
          <AddIcon />
        </Fab>
      </Tooltip>
    </Container>
  );
};

export default Store;