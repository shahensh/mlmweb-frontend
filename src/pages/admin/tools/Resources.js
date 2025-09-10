import React, { useState } from 'react';
import { Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid, Card, CardContent, CardActions, IconButton, Stack } from '@mui/material';
import { Add, Edit, Delete, Download } from '@mui/icons-material';

const defaultResources = [
  { id: 1, title: 'Product Guide', description: 'Product guide for new members', date: '2024-07-01', fileUrl: 'https://example.com/guide.pdf' },
  { id: 2, title: 'Compensation Plan', description: 'Compensation plan details', date: '2024-07-02', fileUrl: 'https://example.com/plan.pdf' },
];

const AdminResources = () => {
  const [resources, setResources] = useState(defaultResources);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editResource, setEditResource] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', date: '', fileUrl: '' });

  const handleOpen = (resource) => {
    setEditResource(resource);
    setForm(resource || { title: '', description: '', date: '', fileUrl: '' });
    setDialogOpen(true);
  };
  const handleClose = () => { setDialogOpen(false); setEditResource(null); };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSave = () => {
    let newResources;
    const resourceData = { ...form, id: editResource ? editResource.id : Date.now() };
    if (editResource) {
      newResources = resources.map((r) => (r.id === editResource.id ? resourceData : r));
    } else {
      newResources = [resourceData, ...resources];
    }
    setResources(newResources);
    handleClose();
  };
  const handleDelete = (id) => {
    setResources(resources.filter((r) => r.id !== id));
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', py: 4, px: { xs: 1, sm: 3 } }}>
      <Box maxWidth="md" mx="auto">
        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Manage Resources
          </Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen(null)} sx={{ ml: 'auto' }}>Add Resource</Button>
        </Stack>
        <Grid container spacing={3}>
          {resources.map((resource) => (
            <Grid item xs={12} sm={6} md={4} key={resource.id}>
              <Card sx={{ height: 220, minHeight: 220, display: 'flex', flexDirection: 'column', boxShadow: 3 }}>
                <CardContent sx={{ flexGrow: 1, minHeight: 100, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{resource.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{resource.description}</Typography>
                  <Typography variant="subtitle2" color="text.secondary">Date: {resource.date}</Typography>
                </CardContent>
                <CardActions>
                  <IconButton component="a" href={resource.fileUrl} target="_blank" color="primary"><Download /></IconButton>
                  <IconButton onClick={() => handleOpen(resource)}><Edit /></IconButton>
                  <IconButton onClick={() => handleDelete(resource.id)} color="error"><Delete /></IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
        {/* Add/Edit Resource Dialog */}
        <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
          <DialogTitle>{editResource ? 'Edit Resource' : 'Add Resource'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField label="Title" name="title" value={form.title} onChange={handleChange} fullWidth size="small" />
              <TextField label="Description" name="description" value={form.description} onChange={handleChange} fullWidth size="small" multiline rows={2} />
              <TextField label="Date" name="date" value={form.date} onChange={handleChange} fullWidth size="small" type="date" InputLabelProps={{ shrink: true }} />
              <TextField label="File URL" name="fileUrl" value={form.fileUrl} onChange={handleChange} fullWidth size="small" />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button onClick={handleSave} variant="contained">Save</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default AdminResources; 