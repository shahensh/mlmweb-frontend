import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid, Card, CardContent, CardActions, IconButton, Chip, Stack, Snackbar, Alert
} from '@mui/material';
import { Add, Edit, Delete, Link as LinkIcon, Event } from '@mui/icons-material';
import format from 'date-fns/format';
import isPast from 'date-fns/isPast';
import { content as contentApi } from '../../../services/api';

const AdminWebinars = () => {
  const [webinars, setWebinars] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentWebinar, setCurrentWebinar] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '', url: '', date: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchWebinars = async () => {
    try {
      const response = await contentApi.getAll({ type: 'webinar' });
      let webinarsArr = [];
      if (Array.isArray(response)) {
        webinarsArr = response;
      } else if (Array.isArray(response.data)) {
        webinarsArr = response.data;
      } else if (Array.isArray(response.data?.data)) {
        webinarsArr = response.data.data;
      }
      setWebinars(webinarsArr);
    } catch (error) {
      console.error('Error fetching webinars:', error);
      setWebinars([]);
    }
  };

  useEffect(() => {
    fetchWebinars();
  }, []);

  const handleOpenDialog = (webinar) => {
    setCurrentWebinar(webinar);
    const webinarDate = webinar?.date ? format(new Date(webinar.date), 'yyyy-MM-dd') : '';
    setFormData(webinar ? { title: webinar.title, description: webinar.description, url: webinar.url, date: webinarDate } : { title: '', description: '', url: '', date: '' });
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setCurrentWebinar(null);
    setFormData({ title: '', description: '', url: '', date: '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      const dataToSave = { ...formData, type: 'webinar' };
      if (currentWebinar) {
        await contentApi.update(currentWebinar._id, dataToSave);
        setSnackbar({ open: true, message: 'Webinar updated', severity: 'success' });
      } else {
        await contentApi.create(dataToSave);
        setSnackbar({ open: true, message: 'Webinar created', severity: 'success' });
      }
      fetchWebinars();
      handleCloseDialog();
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to save webinar', severity: 'error' });
      console.error('Error saving webinar:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await contentApi.delete(id);
      fetchWebinars();
    } catch (error) {
      console.error('Error deleting webinar:', error);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Webinar Management
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog(null)}>
          Add Webinar
        </Button>
      </Stack>

      <Grid container spacing={3}>
        {(webinars || []).map((webinar) => {
          const status = webinar.date && isPast(new Date(webinar.date)) ? 'Past' : 'Upcoming';
          return (
            <Grid item xs={12} sm={6} md={4} key={webinar._id}>
              <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>{webinar.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {webinar.description}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                     <Event fontSize="small" />
                     <Typography variant="body2">{webinar.date ? format(new Date(webinar.date), 'PPP') : 'No Date'}</Typography>
                  </Stack>
                   <Chip label={status} color={status === 'Upcoming' ? 'success' : 'default'} size="small" sx={{ mt: 1 }} />
                </CardContent>
                <CardActions>
                   {status === 'Upcoming' && webinar.url && (
                    <IconButton component="a" href={webinar.url} target="_blank" color="primary"><LinkIcon /></IconButton>
                  )}
                  <IconButton onClick={() => handleOpenDialog(webinar)}><Edit /></IconButton>
                  <IconButton onClick={() => handleDelete(webinar._id)} color="error"><Delete /></IconButton>
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{currentWebinar ? 'Edit Webinar' : 'Add New Webinar'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Title" name="title" value={formData.title} onChange={handleChange} fullWidth autoFocus />
            <TextField label="Description" name="description" value={formData.description} onChange={handleChange} fullWidth multiline rows={3} />
            <TextField label="Join URL" name="url" value={formData.url} onChange={handleChange} fullWidth />
            <TextField label="Date" name="date" value={formData.date} onChange={handleChange} fullWidth type="date" InputLabelProps={{ shrink: true }} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminWebinars; 