import React, { useState } from 'react';
import { Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid, Card, CardContent, CardActions, IconButton, Chip, Stack } from '@mui/material';
import { Add, Edit, Delete, Link as LinkIcon, People } from '@mui/icons-material';

const defaultCalls = [
  { id: 1, title: 'Welcome Call', description: 'Introductory call for new users.', date: '2024-07-02', participants: 'User, Admin', joinLink: 'https://zoom.us/j/123456789' },
  { id: 2, title: 'Strategy Session', description: 'Discuss growth strategies.', date: '2024-07-12', participants: 'User, Admin', joinLink: '' },
];

const AdminCalls = () => {
  const [calls, setCalls] = useState(defaultCalls);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editCall, setEditCall] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', date: '', participants: '', joinLink: '' });

  const handleOpen = (call) => {
    setEditCall(call);
    setForm(call || { title: '', description: '', date: '', participants: '', joinLink: '' });
    setDialogOpen(true);
  };
  const handleClose = () => { setDialogOpen(false); setEditCall(null); };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSave = () => {
    let newCalls;
    const callData = { ...form, id: editCall ? editCall.id : Date.now() };
    if (editCall) {
      newCalls = calls.map((c) => (c.id === editCall.id ? callData : c));
    } else {
      newCalls = [callData, ...calls];
    }
    setCalls(newCalls);
    handleClose();
  };
  const handleDelete = (id) => {
    setCalls(calls.filter((c) => c.id !== id));
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', py: 4, px: { xs: 1, sm: 3 } }}>
      <Box maxWidth="md" mx="auto">
        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Manage Calls
          </Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen(null)} sx={{ ml: 'auto' }}>Add Call</Button>
        </Stack>
        <Grid container spacing={3}>
          {calls.map((call) => (
            <Grid item xs={12} sm={6} md={4} key={call.id}>
              <Card sx={{ height: 270, minHeight: 270, display: 'flex', flexDirection: 'column', boxShadow: 3 }}>
                <CardContent sx={{ flexGrow: 1, minHeight: 120, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{call.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{call.description}</Typography>
                  <Typography variant="subtitle2" color="text.secondary">Date: {call.date}</Typography>
                  <Typography variant="subtitle2" color="text.secondary">Participants: {call.participants}</Typography>
                </CardContent>
                <CardActions>
                  {call.joinLink && (
                    <IconButton component="a" href={call.joinLink} target="_blank" color="primary"><LinkIcon /></IconButton>
                  )}
                  <IconButton onClick={() => handleOpen(call)}><Edit /></IconButton>
                  <IconButton onClick={() => handleDelete(call.id)} color="error"><Delete /></IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
        {/* Add/Edit Call Dialog */}
        <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
          <DialogTitle>{editCall ? 'Edit Call' : 'Add Call'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField label="Title" name="title" value={form.title} onChange={handleChange} fullWidth size="small" />
              <TextField label="Description" name="description" value={form.description} onChange={handleChange} fullWidth size="small" multiline rows={2} />
              <TextField label="Date" name="date" value={form.date} onChange={handleChange} fullWidth size="small" type="date" InputLabelProps={{ shrink: true }} />
              <TextField label="Participants" name="participants" value={form.participants} onChange={handleChange} fullWidth size="small" />
              <TextField label="Join Link" name="joinLink" value={form.joinLink} onChange={handleChange} fullWidth size="small" />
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

export default AdminCalls; 