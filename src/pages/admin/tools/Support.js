import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Alert,
  Input,
  Divider,
  Paper,
  CircularProgress,
  LinearProgress,
  Tooltip,
  Snackbar,
  Badge,
  Avatar,
  Pagination
} from '@mui/material';
import {
  AttachFile as AttachFileIcon,
  Send as SendIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  Person as PersonIcon,
  AssignmentInd as AssignmentIndIcon
} from '@mui/icons-material';
import { format } from 'date-fns';
import { admin } from '../../../services/api';

const ITEMS_PER_PAGE = 9;

const Support = () => {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [viewTicketDialog, setViewTicketDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [admins, setAdmins] = useState([]);
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    category: 'all',
    assigned: 'all',
    search: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchAdmins();
    fetchTickets();
    const interval = setInterval(fetchTickets, 30000);
    return () => clearInterval(interval);
  }, [filters, currentPage]);

   const fetchAdmins = async () => {
    try {
      const response = await admin.users.getAll();
      setAdmins(response.data || response); // Handle both response formats
    } catch (err) {
      console.error('Error fetching admins:', err);
      setError(err.response?.data?.message || 'Failed to fetch admin users');
    }
  };

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const params = {
        status: filters.status !== 'all' ? filters.status : undefined,
        priority: filters.priority !== 'all' ? filters.priority : undefined,
        category: filters.category !== 'all' ? filters.category : undefined,
        assigned: filters.assigned !== 'all' ? filters.assigned : undefined,
        search: filters.search || undefined,
        page: currentPage,
        limit: ITEMS_PER_PAGE
      };
  
      // Clean up undefined parameters
      Object.keys(params).forEach(key => params[key] === undefined && delete params[key]);
  
      const response = await admin.tickets.getAll(params);
      setTickets(response.data?.tickets || response.tickets || []);
      setTotalPages(response.data?.totalPages || response.totalPages || 1);
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch tickets');
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewTicket = async (ticket) => {
    try {
      setLoading(true);
      const response = await admin.tickets.getById(ticket._id);
      setSelectedTicket(response); // response is already the data object
      setViewTicketDialog(true);
    } catch (err) {
      setError(err.message || 'Failed to fetch ticket details');
    } finally {
      setLoading(false);
    }
  };
  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      setLoading(true);
      const response = await admin.tickets.updateStatus(ticketId, newStatus);
      setSelectedTicket(response);
      setSuccess(`Ticket status updated to ${newStatus}`);
      fetchTickets();
    } catch (err) {
      setError('Failed to update ticket status');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignTicket = async (ticketId, adminId) => {
    try {
      setLoading(true);
      const response = await admin.tickets.assign(ticketId, adminId);
      setSelectedTicket(response);
      setSuccess(`Ticket assigned successfully`);
      fetchTickets();
    } catch (err) {
      setError('Failed to assign ticket');
    } finally {
      setLoading(false);
    }
  };

  const handlePriorityChange = async (ticketId, newPriority) => {
    try {
      setLoading(true);
      const response = await admin.tickets.updatePriority(ticketId, newPriority);
      setSelectedTicket(response);
      setSuccess(`Ticket priority updated to ${newPriority}`);
      fetchTickets();
    } catch (err) {
      setError('Failed to update ticket priority');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
    setCurrentPage(1); // Reset to first page when filters change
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

  const handleCloseSnackbar = () => {
    setError('');
    setSuccess('');
  };

  return (
    <Box sx={{ p: 3 }}>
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
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={handleCloseSnackbar} sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>

      <Typography variant="h4" sx={{ mb: 3 }}>Support Tickets</Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" gap={2}>
          <TextField
            size="small"
            placeholder="Search tickets..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            sx={{ minWidth: 250 }}
          />
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={filters.status}
              label="Status"
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="open">Open</MenuItem>
              <MenuItem value="in-progress">In Progress</MenuItem>
              <MenuItem value="resolved">Resolved</MenuItem>
              <MenuItem value="closed">Closed</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Priority</InputLabel>
            <Select
              value={filters.priority}
              label="Priority"
              onChange={(e) => handleFilterChange('priority', e.target.value)}
            >
              <MenuItem value="all">All Priorities</MenuItem>
              <MenuItem value="urgent">Urgent</MenuItem>
              <MenuItem value="high">High</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="low">Low</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={filters.category}
              label="Category"
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <MenuItem value="all">All Categories</MenuItem>
              <MenuItem value="technical">Technical</MenuItem>
              <MenuItem value="billing">Billing</MenuItem>
              <MenuItem value="product">Product</MenuItem>
              <MenuItem value="general">General</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Assigned To</InputLabel>
            <Select
              value={filters.assigned}
              label="Assigned To"
              onChange={(e) => handleFilterChange('assigned', e.target.value)}
            >
              <MenuItem value="all">All Assignments</MenuItem>
              <MenuItem value="unassigned">Unassigned</MenuItem>
              {admins.map(admin => (
                <MenuItem key={admin._id} value={admin._id}>
                  {admin.firstName} {admin.lastName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button 
            variant="contained" 
            onClick={fetchTickets}
            disabled={loading}
          >
            Refresh
          </Button>
        </Stack>
      </Paper>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
          <CircularProgress />
        </Box>
      ) : tickets.length > 0 ? (
        <>
          <Grid container spacing={3}>
            {tickets.map((ticket) => (
              <Grid item xs={12} sm={6} md={4} key={ticket._id}>
                <Card sx={{ height: '100%', position: 'relative' }}>
                  {ticket.priority === 'urgent' && (
                    <Box sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      width: 8,
                      height: 8,
                      bgcolor: 'error.main',
                      borderRadius: '50%',
                      animation: 'pulse 1.5s infinite',
                      '@keyframes pulse': {
                        '0%': { transform: 'scale(1)', opacity: 1 },
                        '50%': { transform: 'scale(1.5)', opacity: 0.7 },
                        '100%': { transform: 'scale(1)', opacity: 1 }
                      }
                    }} />
                  )}
                  <CardContent>
                    <Stack spacing={2}>
                      <Typography variant="h6" noWrap>{ticket.subject}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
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
                      </Stack>
                      <Stack spacing={0.5}>
                        <Typography variant="caption" color="text.secondary">
                        From: {ticket.userId?.email || 'Unknown user'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Created: {format(new Date(ticket.createdAt), 'PPp')}
                        </Typography>
                        {ticket.assignedAdminId && (
                          <Typography variant="caption" color="text.secondary">
                            Assigned: {ticket.assignedAdminId?.firstName}
                          </Typography>
                        )}
                        {ticket.responses?.length > 0 && (
                          <Typography variant="caption" color="text.secondary">
                            Responses: {ticket.responses.length}
                          </Typography>
                        )}
                      </Stack>
                      <Button
                        variant="outlined"
                        fullWidth
                        onClick={() => handleViewTicket(ticket)}
                        disabled={loading}
                      >
                        View Details
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <Pagination
              count={totalPages}
              page={currentPage}
              onChange={handlePageChange}
              color="primary"
              showFirstButton
              showLastButton
            />
          </Box>
        </>
      ) : (
        <Box textAlign="center" py={4}>
          <Typography variant="body1" color="text.secondary">
            No tickets found matching your criteria.
          </Typography>
        </Box>
      )}

      {/* View Ticket Dialog */}
      <Dialog
        open={viewTicketDialog}
        onClose={() => setViewTicketDialog(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedTicket && (
          <>
            <DialogTitle>
              <Typography variant="h6">{selectedTicket.subject}</Typography>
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
              <Typography variant="body1" sx={{ mb: 2 }}>{selectedTicket.description}</Typography>
              {selectedTicket.attachments?.length > 0 && (
                <Box mt={2}>
                  <Typography variant="subtitle2">Attachments:</Typography>
                  {selectedTicket.attachments.map((file, idx) => (
                    <Button
                      key={idx}
                      href={`/${file.path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outlined"
                      sx={{ mr: 1, mb: 1 }}
                    >
                      {file.filename}
                    </Button>
                  ))}
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setViewTicketDialog(false)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Support;