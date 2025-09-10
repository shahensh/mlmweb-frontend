import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Card,
  CardContent,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Alert,
  Input,
  Paper,
  CircularProgress,
  LinearProgress,
  Tooltip,
  Snackbar,
  Badge,
  Avatar,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  AttachFile as AttachFileIcon,
  Send as SendIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { tickets } from '../../services/api';

const ALLOWED_FILE_TYPES = [
  'image/jpeg', 'image/jpg', 'image/png', 'image/gif',
  'application/pdf', 'application/msword', 
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
  'text/plain'
];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_FILES = 5;
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/';

const Help = () => {
  const navigate = useNavigate();
  const [ticketsList, setTicketsList] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [viewTicketDialog, setViewTicketDialog] = useState(false);
  const [newResponse, setNewResponse] = useState('');
  const [responseAttachments, setResponseAttachments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fileUploadProgress, setFileUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const formDataDefaults = {
    subject: '',
    description: '',
    category: 'general',
    priority: 'medium',
    attachments: []
  };
  const [formData, setFormData] = useState(formDataDefaults);

  useEffect(() => {
    fetchTickets();
    // Set up polling for updates every 30 seconds
    const interval = setInterval(fetchTickets, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await tickets.getMyTickets();
      setTicketsList(data);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        setError('Session expired. Please log in again.');
        localStorage.removeItem('token');
        navigate('/auth/login');
      } else {
        setError(err.response?.data?.message || 'Failed to fetch tickets');
      }
    } finally {
      setLoading(false);
    }
  };

  const validateTicketForm = (formData) => {
    if (!formData.subject.trim()) return 'Subject is required.';
    if (formData.subject.trim().length > 200) return 'Subject must be at most 200 characters.';
    if (!formData.description.trim()) return 'Description is required.';
    if (formData.description.trim().length > 2000) return 'Description must be at most 2000 characters.';
    if (!formData.category) return 'Category is required.';
    if (formData.attachments.length > MAX_FILES) return 'You can attach up to 5 files only.';
    
    const invalidFiles = formData.attachments.filter(file => 
      !ALLOWED_FILE_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE
    );
    
    if (invalidFiles.length > 0) {
      return `Invalid files: ${invalidFiles.map(f => f.name).join(', ')}`;
    }
    
    return '';
  };

  const validateResponseForm = (message, attachments) => {
    if (!message.trim()) return 'Message is required.';
    if (attachments.length > MAX_FILES) return 'You can attach up to 5 files only.';
    
    const invalidFiles = attachments.filter(file => 
      !ALLOWED_FILE_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE
    );
    
    if (invalidFiles.length > 0) {
      return `Invalid files: ${invalidFiles.map(f => f.name).join(', ')}`;
    }
    
    return '';
  };

  const handleCreateTicket = async () => {
    const validationError = validateTicketForm(formData);
    if (validationError) {
      setError(validationError);
      return;
    }
    try {
      setLoading(true);
      setFileUploadProgress(0);
      const formDataToSend = new FormData();
      formDataToSend.append('subject', formData.subject.trim());
      formDataToSend.append('description', formData.description.trim());
      formDataToSend.append('category', formData.category);
      formDataToSend.append('priority', formData.priority);
      formData.attachments.forEach(file => {
        formDataToSend.append('attachments', file);
      });
      // Use ticketsApi.create API method
      await tickets.create(formDataToSend);
      setDialogOpen(false);
      setFormData(formDataDefaults);
      setError('');
      setSuccess('Ticket created successfully!');
      fetchTickets();
    } catch (err) {
      if (err && err.message && err.message !== 'Network error') {
        setError(err.message);
      } else {
        setError('Failed to create ticket. Please try again.');
      }
      console.error('Ticket creation error:', err);
    } finally {
      setLoading(false);
      setFileUploadProgress(0);
    }
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    const allFiles = [...formData.attachments, ...files];
    
    if (allFiles.length > MAX_FILES) {
      setError(`You can attach up to ${MAX_FILES} files only.`);
      return;
    }
    
    const invalidFiles = files.filter(file => 
      !ALLOWED_FILE_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE
    );
    
    if (invalidFiles.length > 0) {
      setError(`Invalid files: ${invalidFiles.map(f => f.name).join(', ')}`);
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      attachments: allFiles
    }));
  };

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const handleResponseFileChange = (event) => {
    const files = Array.from(event.target.files);
    const allFiles = [...responseAttachments, ...files];
    
    if (allFiles.length > MAX_FILES) {
      setError(`You can attach up to ${MAX_FILES} files only.`);
      return;
    }
    
    const invalidFiles = files.filter(file => 
      !ALLOWED_FILE_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE
    );
    
    if (invalidFiles.length > 0) {
      setError(`Invalid files: ${invalidFiles.map(f => f.name).join(', ')}`);
      return;
    }
    
    setResponseAttachments(allFiles);
  };

  const removeResponseAttachment = (index) => {
    setResponseAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSendResponse = async () => {
    const validationError = validateResponseForm(newResponse, responseAttachments);
    if (validationError) {
      setError(validationError);
      return;
    }
    
    try {
      setLoading(true);
      setFileUploadProgress(0);
      
      const formDataToSend = new FormData();
      formDataToSend.append('message', newResponse.trim());
      responseAttachments.forEach(file => {
        formDataToSend.append('attachments', file);
      });

      const response = await tickets.respondToTicket(selectedTicket._id, formDataToSend);
      
      setNewResponse('');
      setResponseAttachments([]);
      setSelectedTicket(response);
      setError('');
      setSuccess('Response sent successfully!');
      fetchTickets();
    } catch (err) {
      setError(err.message || 'Failed to send response');
    } finally {
      setLoading(false);
      setFileUploadProgress(0);
    }
  };

  const handleViewTicket = async (ticket) => {
    try {
      setLoading(true);
      const data = await tickets.getTicket(ticket._id);
      setSelectedTicket(data);
      setRating(data.satisfactionRating || 0);
      setViewTicketDialog(true);
    } catch (err) {
      setError('Failed to fetch ticket details');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      setLoading(true);
      const data = await tickets.updateStatus(selectedTicket._id, newStatus);
      setSelectedTicket(data);
      setSuccess(`Ticket marked as ${newStatus}`);
      fetchTickets();
    } catch (err) {
      setError('Failed to update ticket status');
    } finally {
      setLoading(false);
    }
  };

  const handleRateTicket = async () => {
    try {
      setLoading(true);
      const data = await tickets.rateTicket(selectedTicket._id, rating);
      setSelectedTicket(data);
      setSuccess('Thank you for your rating!');
      fetchTickets();
    } catch (err) {
      setError('Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'error';
      case 'in-progress': return 'warning';
      case 'resolved': return 'success';
      case 'closed': return 'default';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const filteredTickets = ticketsList.filter(ticket => {
    if (statusFilter === 'all') return true;
    return ticket.status === statusFilter;
  });

  const handleCloseSnackbar = () => {
    setError('');
    setSuccess('');
  };

  const handleCloseSnbar = () => {};

  return (
    <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>
      {/* Error/Success Snackbars */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="error" onClose={handleCloseSnackbar} sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
      
      <Snackbar
        open={!!success}
        autoHideDuration={6000}
        onClose={handleCloseSnbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={handleCloseSnackbar} sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontSize: { xs: '1.3rem', sm: '2rem' } }}>Help & Support</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setDialogOpen(true)}
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          Create Ticket
        </Button>
      </Stack>

      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 4 }}>
        <Typography variant="h6" gutterBottom sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}>Need Help?</Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Create a support ticket and our team will assist you as soon as possible.
        </Typography>
      </Paper>

      <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 4 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}>My Tickets</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ width: { xs: '100%', sm: 'auto' } }}>
            <TextField
              size="small"
              placeholder="Search tickets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && fetchTickets()}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            />
            <FormControl size="small" sx={{ minWidth: 120, width: { xs: '100%', sm: 'auto' } }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="open">Open</MenuItem>
                <MenuItem value="in-progress">In Progress</MenuItem>
                <MenuItem value="resolved">Resolved</MenuItem>
                <MenuItem value="closed">Closed</MenuItem>
              </Select>
            </FormControl>
            <Button 
              variant="outlined" 
              onClick={fetchTickets}
              disabled={loading}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Refresh
            </Button>
          </Stack>
        </Stack>
        
        {loading && !fileUploadProgress ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress />
          </Box>
        ) : filteredTickets.length > 0 ? (
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {filteredTickets.map((ticket) => (
              <Grid item xs={12} sm={6} md={4} key={ticket._id}>
                <Card sx={{ height: '100%', position: 'relative' }}>
                  {ticket.assignedAdminId && (
                    <Tooltip title={`Assigned to ${ticket.assignedAdminId.firstName}`}>
                      <Avatar 
                        sx={{ 
                          position: 'absolute', 
                          top: 8, 
                          right: 8, 
                          width: 32, 
                          height: 32,
                          bgcolor: 'primary.light',
                          color: 'primary.dark'
                        }}
                      >
                        {ticket.assignedAdminId.firstName.charAt(0)}
                      </Avatar>
                    </Tooltip>
                  )}
                  <CardContent>
                    <Stack spacing={2}>
                      <Typography variant="subtitle1" noWrap sx={{ fontSize: { xs: '1rem', sm: '1.2rem' } }}>{ticket.subject}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        fontSize: { xs: '0.95rem', sm: '1rem' }
                      }}>
                        {ticket.description}
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                        <Chip
                          label={ticket.status.toUpperCase()}
                          color={getStatusColor(ticket.status)}
                          size="small"
                        />
                        <Chip
                          label={ticket.priority.toUpperCase()}
                          color={getPriorityColor(ticket.priority)}
                          size="small"
                        />
                        <Chip
                          label={ticket.category.toUpperCase()}
                          size="small"
                        />
                        {ticket.satisfactionRating && (
                          <Chip
                            icon={<StarIcon sx={{ fontSize: '14px' }} />}
                            label={ticket.satisfactionRating}
                            size="small"
                            color="primary"
                          />
                        )}
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        Created: {format(new Date(ticket.createdAt), 'PPp')}
                      </Typography>
                      <Button
                        variant="outlined"
                        fullWidth
                        onClick={() => handleViewTicket(ticket)}
                        disabled={loading}
                        sx={{ fontSize: { xs: '0.95rem', sm: '1rem' } }}
                      >
                        View Details
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Box textAlign="center" py={4}>
            <Typography variant="body2" color="text.secondary">
              No tickets found. Create a new ticket to get help from our support team.
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Create Ticket Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { m: { xs: 1, sm: 3 } } }}
      >
        <DialogTitle sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}>Create Support Ticket</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Subject"
              fullWidth
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              required
              inputProps={{ maxLength: 200 }}
              helperText={`${formData.subject.length}/200 characters`}
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              inputProps={{ maxLength: 2000 }}
              helperText={`${formData.description.length}/2000 characters`}
            />
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={formData.category}
                label="Category"
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <MenuItem value="technical">Technical</MenuItem>
                <MenuItem value="billing">Billing</MenuItem>
                <MenuItem value="product">Product</MenuItem>
                <MenuItem value="general">General</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Priority</InputLabel>
              <Select
                value={formData.priority}
                label="Priority"
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="urgent">Urgent</MenuItem>
              </Select>
            </FormControl>
            <Box>
              <Input
                type="file"
                multiple
                onChange={handleFileChange}
                sx={{ display: 'none' }}
                id="ticket-attachments"
                disabled={formData.attachments.length >= MAX_FILES}
              />
              <label htmlFor="ticket-attachments">
                <Button
                  component="span"
                  startIcon={<AttachFileIcon />}
                  disabled={formData.attachments.length >= MAX_FILES}
                  sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                  Attach Files ({formData.attachments.length}/{MAX_FILES})
                </Button>
              </label>
              {fileUploadProgress > 0 && fileUploadProgress < 100 && (
                <LinearProgress 
                  variant="determinate" 
                  value={fileUploadProgress} 
                  sx={{ mt: 1 }}
                />
              )}
              {formData.attachments.length > 0 && (
                <Stack spacing={1} sx={{ mt: 1 }}>
                  {formData.attachments.map((file, index) => (
                    <Stack 
                      key={index} 
                      direction="row" 
                      alignItems="center" 
                      justifyContent="space-between"
                      sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 1 }}
                    >
                      <Typography variant="body2" noWrap sx={{ maxWidth: '80%' }}>
                        {file.name} ({Math.round(file.size / 1024)} KB)
                      </Typography>
                      <IconButton 
                        size="small" 
                        onClick={() => removeAttachment(index)}
                        color="error"
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  ))}
                </Stack>
              )}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} disabled={loading} sx={{ width: { xs: '50%', sm: 'auto' } }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateTicket}
            disabled={!formData.subject || !formData.description || loading}
            sx={{ width: { xs: '50%', sm: 'auto' } }}
          >
            {loading ? <CircularProgress size={24} /> : 'Create Ticket'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Ticket Dialog */}
      <Dialog
        open={viewTicketDialog}
        onClose={() => setViewTicketDialog(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { m: { xs: 1, sm: 3 } } }}
      >
        {selectedTicket && (
          <>
            <DialogTitle sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}>
              <Typography variant="h6" sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}>{selectedTicket.subject}</Typography>
              <Typography variant="subtitle2" color="text.secondary">
                User: {selectedTicket.userId?.email || selectedTicket.userId}
              </Typography>
              <Typography variant="subtitle2" color="text.secondary">
                Status: {selectedTicket.status}
              </Typography>
              <Typography variant="subtitle2" color="text.secondary">
                Priority: {selectedTicket.priority}
              </Typography>
              <Typography variant="subtitle2" color="text.secondary">
                Category: {selectedTicket.category}
              </Typography>
              <Typography variant="subtitle2" color="text.secondary">
                Created: {new Date(selectedTicket.createdAt).toLocaleString()}
              </Typography>
            </DialogTitle>
            <DialogContent dividers>
              <Typography variant="body2" sx={{ mb: 2 }}>{selectedTicket.description}</Typography>
              {selectedTicket.attachments?.length > 0 && (
                <Box mt={2}>
                  <Typography variant="subtitle2">Attachments:</Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {selectedTicket.attachments.map((file, idx) => (
                      <Button
                        key={idx}
                        href={`${API_URL.replace(/\/?$/, '')}/${file.path.replace(/^\?uploads/, 'uploads').replace(/^\//, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="outlined"
                        sx={{ mr: 1, mb: 1, fontSize: { xs: '0.9rem', sm: '1rem' } }}
                      >
                        {file.filename}
                      </Button>
                    ))}
                  </Stack>
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setViewTicketDialog(false)} sx={{ width: { xs: '100%', sm: 'auto' } }}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Help;