import React, { useState } from 'react';
import {
  Box, Container, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, IconButton, TextField, Select, MenuItem, FormControl, InputLabel, Switch, Stack, Divider, Grid, useMediaQuery, useTheme
} from '@mui/material';
import { Edit, Delete, Add, Save, Cancel } from '@mui/icons-material';

const matrixTypes = ['2x2', '3x3', '4x4', '5x5'];
const commissionTypes = ['Flat', 'Percentage'];
const applyToTypes = ['Direct Sponsor', 'Upline', 'All'];

const mockCommissionSettings = [
  { id: 1, matrix: '2x2', level: 1, members: 2, type: 'Percentage', value: 10, currency: '%', amount: 100 },
  { id: 2, matrix: '2x2', level: 2, members: 4, type: 'Percentage', value: 5, currency: '%', amount: 200 },
  { id: 3, matrix: '3x3', level: 1, members: 3, type: 'Percentage', value: 12, currency: '%', amount: 150 },
  { id: 4, matrix: '3x3', level: 2, members: 9, type: 'Percentage', value: 6, currency: '%', amount: 300 },
];

const mockEarnings = [
  { id: 1, userId: 'U001', matrix: '3x3', level: 2, from: 'Downline A', amount: 300, date: '2024-06-20', status: 'Paid' },
  { id: 2, userId: 'U002', matrix: '2x2', level: 1, from: 'Referral B', amount: 100, date: '2024-06-20', status: 'Paid' },
];

const CommissionManagement = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // State for commission settings
  const [commissionSettings, setCommissionSettings] = useState(mockCommissionSettings);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    matrix: '',
    level: '',
    members: '',
    type: 'Flat',
    value: '',
    currency: '₹',
    applyTo: 'All',
    bonus: '',
  });
  const [autoDistribute, setAutoDistribute] = useState(false);

  // State for earnings summary
  const [earnings, setEarnings] = useState(mockEarnings);
  const [filter, setFilter] = useState({ user: '', matrix: '', level: '', date: '' });

  // Handlers for form
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'matrix' || name === 'level') {
      // Auto-calculate members in level
      const matrixNum = parseInt(form.matrix.split('x')[0] || value.split('x')[0]);
      const levelNum = name === 'level' ? parseInt(value) : parseInt(form.level);
      if (matrixNum && levelNum) {
        setForm((prev) => ({ ...prev, members: Math.pow(matrixNum, levelNum) }));
      }
    }
  };

  const handleEdit = (id) => {
    setEditingId(id);
    const row = commissionSettings.find((c) => c.id === id);
    setForm({
      matrix: row.matrix,
      level: row.level,
      members: row.members,
      type: row.type,
      value: row.value,
      currency: row.currency,
      applyTo: 'All',
      bonus: '',
    });
  };

  const handleDelete = (id) => {
    setCommissionSettings((prev) => prev.filter((c) => c.id !== id));
  };

  const handleSave = () => {
    if (editingId) {
      setCommissionSettings((prev) => prev.map((c) => c.id === editingId ? { ...c, ...form } : c));
      setEditingId(null);
    } else {
      setCommissionSettings((prev) => [...prev, { ...form, id: Date.now() }]);
    }
    setForm({ matrix: '', level: '', members: '', type: 'Flat', value: '', currency: '₹', applyTo: 'All', bonus: '' });
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm({ matrix: '', level: '', members: '', type: 'Flat', value: '', currency: '₹', applyTo: 'All', bonus: '' });
  };

  // Filter earnings
  const filteredEarnings = earnings.filter(e =>
    (!filter.user || e.userId.includes(filter.user)) &&
    (!filter.matrix || e.matrix === filter.matrix) &&
    (!filter.level || e.level === Number(filter.level)) &&
    (!filter.date || e.date === filter.date)
  );

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', py: 4, px: { xs: 1, sm: 3 } }}>
      <Container maxWidth="xl">
        <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold', background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Commission Management
        </Typography>
        {/* Commission Settings Table */}
        <Paper sx={{ p: { xs: 1, sm: 3 }, mb: 3, overflowX: 'auto' }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Commission Settings</Typography>
          <TableContainer sx={{ minWidth: 600 }}>
            <Table size="small" sx={{ minWidth: 600 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Matrix Plan</TableCell>
                  <TableCell>Level</TableCell>
                  <TableCell>Members in Level</TableCell>
                  <TableCell>Commission (%)</TableCell>
                  <TableCell>Commission (₹)</TableCell>
                  <TableCell align="center">Edit</TableCell>
                  <TableCell align="center">Delete</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {commissionSettings.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.matrix}</TableCell>
                    <TableCell>{row.level}</TableCell>
                    <TableCell>{row.members}</TableCell>
                    <TableCell>{row.type === 'Percentage' ? `${row.value}%` : '-'}</TableCell>
                    <TableCell>{row.type === 'Flat' ? `₹${row.value}` : `₹${row.amount}`}</TableCell>
                    <TableCell align="center">
                      <IconButton size="small" onClick={() => handleEdit(row.id)}><Edit /></IconButton>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton size="small" color="error" onClick={() => handleDelete(row.id)}><Delete /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Add/Edit Commission Configuration */}
        <Paper sx={{ p: { xs: 1, sm: 3 }, mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>{editingId ? 'Edit' : 'Add'} Commission Configuration</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Matrix Plan</InputLabel>
                <Select name="matrix" value={form.matrix} label="Matrix Plan" onChange={handleFormChange}>
                  {matrixTypes.map((type) => <MenuItem key={type} value={type}>{type}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={2}>
              <TextField name="level" label="Level" size="small" fullWidth value={form.level} onChange={handleFormChange} type="number" />
            </Grid>
            <Grid item xs={6} sm={2}>
              <TextField name="members" label="Members in Level" size="small" fullWidth value={form.members} InputProps={{ readOnly: true }} />
            </Grid>
            <Grid item xs={6} sm={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Type</InputLabel>
                <Select name="type" value={form.type} label="Type" onChange={handleFormChange}>
                  {commissionTypes.map((type) => <MenuItem key={type} value={type}>{type}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={2}>
              <TextField name="value" label="Value" size="small" fullWidth value={form.value} onChange={handleFormChange} />
            </Grid>
            <Grid item xs={6} sm={1}>
              <FormControl fullWidth size="small">
                <InputLabel>₹/%</InputLabel>
                <Select name="currency" value={form.currency} label="₹/%" onChange={handleFormChange}>
                  <MenuItem value="₹">₹</MenuItem>
                  <MenuItem value="%">%</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Apply To</InputLabel>
                <Select name="applyTo" value={form.applyTo} label="Apply To" onChange={handleFormChange}>
                  {applyToTypes.map((type) => <MenuItem key={type} value={type}>{type}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField name="bonus" label="Bonus on Completion (Optional)" size="small" fullWidth value={form.bonus} onChange={handleFormChange} />
            </Grid>
            <Grid item xs={12} sm={2} display="flex" alignItems="center">
              <Button variant="contained" color="primary" size="small" fullWidth={isMobile} startIcon={editingId ? <Save /> : <Add />} onClick={handleSave} sx={{ mr: 1 }}>
                {editingId ? 'Save' : 'Add'}
              </Button>
              {editingId && (
                <Button variant="outlined" color="secondary" size="small" fullWidth={isMobile} startIcon={<Cancel />} onClick={handleCancel}>
                  Cancel
                </Button>
              )}
            </Grid>
            <Grid item xs={12} sm={3} display="flex" alignItems="center">
              <Typography variant="body2" sx={{ mr: 1 }}>Auto Distribute Income</Typography>
              <Switch checked={autoDistribute} onChange={() => setAutoDistribute((v) => !v)} />
            </Grid>
          </Grid>
        </Paper>

        {/* Earnings Summary & Live Tracker */}
        <Paper sx={{ p: { xs: 1, sm: 3 }, mb: 3, overflowX: 'auto' }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Earnings Summary & Live Tracker</Typography>
          <Stack direction={isMobile ? 'column' : 'row'} spacing={2} sx={{ mb: 2 }}>
            <TextField size="small" label="User ID" value={filter.user} onChange={e => setFilter(f => ({ ...f, user: e.target.value }))} sx={{ minWidth: 120 }} />
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Matrix</InputLabel>
              <Select value={filter.matrix} label="Matrix" onChange={e => setFilter(f => ({ ...f, matrix: e.target.value }))}>
                <MenuItem value="">All</MenuItem>
                {matrixTypes.map(type => <MenuItem key={type} value={type}>{type}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField size="small" label="Level" value={filter.level} onChange={e => setFilter(f => ({ ...f, level: e.target.value }))} sx={{ minWidth: 80 }} />
            <TextField size="small" label="Date" type="date" value={filter.date} onChange={e => setFilter(f => ({ ...f, date: e.target.value }))} InputLabelProps={{ shrink: true }} sx={{ minWidth: 120 }} />
          </Stack>
          <TableContainer sx={{ minWidth: 600 }}>
            <Table size="small" sx={{ minWidth: 600 }}>
              <TableHead>
                <TableRow>
                  <TableCell>User ID</TableCell>
                  <TableCell>Matrix Plan</TableCell>
                  <TableCell>Level</TableCell>
                  <TableCell>Earned From</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredEarnings.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.userId}</TableCell>
                    <TableCell>{row.matrix}</TableCell>
                    <TableCell>{row.level}</TableCell>
                    <TableCell>{row.from}</TableCell>
                    <TableCell>₹{row.amount}</TableCell>
                    <TableCell>{row.date}</TableCell>
                    <TableCell>
                      <Typography color={row.status === 'Paid' ? 'success.main' : row.status === 'Pending' ? 'warning.main' : 'error.main'}>
                        {row.status}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Container>
    </Box>
  );
};

export default CommissionManagement; 