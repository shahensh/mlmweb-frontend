import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Collapse,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { products as productsApi } from '../../../services/api';

const PRODUCT_CATEGORIES = [
  { value: 'courses', label: 'Courses' },
  { value: 'webinars', label: 'Webinars' },
  { value: 'coaching', label: 'Coaching' },
  { value: 'marketing_tools', label: 'Marketing Tools' },
  { value: 'kits', label: 'Kits' },
  { value: 'physical_products', label: 'Physical Products' },
  { value: 'other', label: 'Other' }
];

const DIGITAL_CONTENT_TYPES = [
  { value: 'course', label: 'Course' },
  { value: 'webinar', label: 'Webinar' },
  { value: 'coaching', label: 'Coaching' },
  { value: 'tool', label: 'Tool' },
  { value: 'document', label: 'Document' },
  { value: 'video', label: 'Video' },
  { value: 'other', label: 'Other' }
];

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    image: '',
    category: '',
    isActive: true,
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
    }
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await productsApi.getAllAdmin();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleOpenDialog = (product = null) => {
    if (product) {
      setSelectedProduct(product);
      setFormData({
        ...product,
        price: product.price.toString(),
        digitalContent: product.digitalContent || {
          type: '',
          accessLink: '',
          duration: ''
        },
        shippingInfo: product.shippingInfo || {
          weight: '',
          dimensions: {
            length: '',
            width: '',
            height: ''
          },
          shippingClass: 'standard'
        }
      });
    } else {
      setSelectedProduct(null);
      setFormData({
        name: '',
        price: '',
        description: '',
        image: '',
        category: '',
        isActive: true,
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
        }
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedProduct(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        isDigital: ['courses', 'webinars', 'coaching', 'marketing_tools'].includes(formData.category),
        requiresShipping: !['courses', 'webinars', 'coaching', 'marketing_tools'].includes(formData.category)
      };

      if (selectedProduct) {
        await productsApi.update(selectedProduct._id, productData);
      } else {
        await productsApi.create(productData);
      }
      fetchProducts();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productsApi.delete(productId);
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  const isDigitalProduct = ['courses', 'webinars', 'coaching', 'marketing_tools'].includes(formData.category);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">Product Management</Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog()}
              >
                Add New Product
              </Button>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product._id}>
                      <TableCell>{product.name}</TableCell>
                      <TableCell>₹{product.price}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>
                        {product.isDigital ? 'Digital' : 'Physical'}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={product.isActive}
                          onChange={async () => {
                            await productsApi.update(product._id, { 
                              isActive: !product.isActive 
                            });
                            fetchProducts();
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton onClick={() => handleOpenDialog(product)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => handleDelete(product._id)}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedProduct ? 'Edit Product' : 'Add New Product'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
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
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={formData.category}
                    label="Category"
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {PRODUCT_CATEGORIES.map((category) => (
                      <MenuItem key={category.value} value={category.value}>
                        {category.label}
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
              <Grid item xs={12}>
                <Collapse in={isDigitalProduct}>
                  <Typography variant="subtitle1" gutterBottom>
                    Digital Content Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth required={isDigitalProduct}>
                        <InputLabel>Content Type</InputLabel>
                        <Select
                          value={formData.digitalContent.type}
                          label="Content Type"
                          onChange={(e) => setFormData({
                            ...formData,
                            digitalContent: {
                              ...formData.digitalContent,
                              type: e.target.value
                            }
                          })}
                        >
                          {DIGITAL_CONTENT_TYPES.map((type) => (
                            <MenuItem key={type.value} value={type.value}>
                              {type.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Access Link"
                        value={formData.digitalContent.accessLink}
                        onChange={(e) => setFormData({
                          ...formData,
                          digitalContent: {
                            ...formData.digitalContent,
                            accessLink: e.target.value
                          }
                        })}
                        required={isDigitalProduct}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Duration (e.g., '2 hours', '4 weeks')"
                        value={formData.digitalContent.duration}
                        onChange={(e) => setFormData({
                          ...formData,
                          digitalContent: {
                            ...formData.digitalContent,
                            duration: e.target.value
                          }
                        })}
                        required={isDigitalProduct && ['course', 'coaching', 'webinar'].includes(formData.digitalContent.type)}
                      />
                    </Grid>
                  </Grid>
                </Collapse>
              </Grid>

              {/* Physical Product Fields */}
              <Grid item xs={12}>
                <Collapse in={!isDigitalProduct}>
                  <Typography variant="subtitle1" gutterBottom>
                    Shipping Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Weight (kg)"
                        type="number"
                        value={formData.shippingInfo.weight}
                        onChange={(e) => setFormData({
                          ...formData,
                          shippingInfo: {
                            ...formData.shippingInfo,
                            weight: e.target.value
                          }
                        })}
                        required={!isDigitalProduct}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth required={!isDigitalProduct}>
                        <InputLabel>Shipping Class</InputLabel>
                        <Select
                          value={formData.shippingInfo.shippingClass}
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
                            value={formData.shippingInfo.dimensions.length}
                            onChange={(e) => setFormData({
                              ...formData,
                              shippingInfo: {
                                ...formData.shippingInfo,
                                dimensions: {
                                  ...formData.shippingInfo.dimensions,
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
                            value={formData.shippingInfo.dimensions.width}
                            onChange={(e) => setFormData({
                              ...formData,
                              shippingInfo: {
                                ...formData.shippingInfo,
                                dimensions: {
                                  ...formData.shippingInfo.dimensions,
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
                            value={formData.shippingInfo.dimensions.height}
                            onChange={(e) => setFormData({
                              ...formData,
                              shippingInfo: {
                                ...formData.shippingInfo,
                                dimensions: {
                                  ...formData.shippingInfo.dimensions,
                                  height: e.target.value
                                }
                              }
                            })}
                          />
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                </Collapse>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained" color="primary">
              {selectedProduct ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};

export default ProductManagement; 