import React, { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, IconButton, CircularProgress, Alert, Snackbar
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { content as contentApi } from '../../../services/api';

const ResourceManagement = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentResource, setCurrentResource] = useState({ title: '', description: '', url: '', tags: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchResources = async () => {
    try {
      setLoading(true);
      const response = await contentApi.getAll({ type: 'resource' });
      let resourcesArr = [];
      if (Array.isArray(response)) {
        resourcesArr = response;
      } else if (Array.isArray(response.data)) {
        resourcesArr = response.data;
      } else if (Array.isArray(response.data?.data)) {
        resourcesArr = response.data.data;
      }
      setResources(resourcesArr);
    } catch (err) {
      setError('Failed to fetch resources.');
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handleOpen = (resource = null) => {
    if (resource) {
      setIsEditing(true);
      setCurrentResource({ ...resource, tags: resource.tags.join(', ') });
    } else {
      setIsEditing(false);
      setCurrentResource({ title: '', description: '', url: '', tags: '' });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentResource(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      const resourceData = {
        ...currentResource,
        type: 'resource',
        tags: currentResource.tags.split(',').map(tag => tag.trim()).filter(Boolean),
      };

      if (isEditing) {
        await contentApi.update(currentResource._id, resourceData);
        setSnackbar({ open: true, message: 'Resource updated successfully!', severity: 'success' });
      } else {
        await contentApi.create(resourceData);
        setSnackbar({ open: true, message: 'Resource added successfully!', severity: 'success' });
      }
      fetchResources();
      handleClose();
    } catch (err) {
      setSnackbar({ open: true, message: 'An error occurred.', severity: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this resource?')) {
      try {
        await contentApi.delete(id);
        setSnackbar({ open: true, message: 'Resource deleted successfully!', severity: 'success' });
        fetchResources();
      } catch (err) {
        setSnackbar({ open: true, message: 'Failed to delete resource.', severity: 'error' });
      }
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" fontWeight="bold">Manage Resources</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()}>
          Add Resource
        </Button>
      </Box>

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      
      {!loading && !error && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>URL</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(resources || []).map((resource) => (
                <TableRow key={resource._id}>
                  <TableCell>{resource.title}</TableCell>
                  <TableCell>{resource.description}</TableCell>
                  <TableCell><a href={resource.url} target="_blank" rel="noopener noreferrer">{resource.url}</a></TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleOpen(resource)}><EditIcon /></IconButton>
                    <IconButton onClick={() => handleDelete(resource._id)}><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>{isEditing ? 'Edit Resource' : 'Add New Resource'}</DialogTitle>
        <DialogContent>
          <TextField autoFocus margin="dense" name="title" label="Title" type="text" fullWidth value={currentResource.title} onChange={handleChange} />
          <TextField margin="dense" name="description" label="Description" type="text" fullWidth multiline rows={3} value={currentResource.description} onChange={handleChange} />
          <TextField margin="dense" name="url" label="URL (e.g., download link)" type="url" fullWidth value={currentResource.url} onChange={handleChange} />
          <TextField margin="dense" name="tags" label="Tags (comma-separated)" type="text" fullWidth value={currentResource.tags} onChange={handleChange} />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">{isEditing ? 'Save Changes' : 'Add Resource'}</Button>
        </DialogActions>
      </Dialog>
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ResourceManagement; 