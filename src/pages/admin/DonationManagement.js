import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Card, CardContent, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Snackbar, Alert } from '@mui/material';

// Mock real-time data (replace with real API/socket in production)
const mockDonations = [
  { id: 1, user: 'John Doe', date: '2024-07-01 10:00', amount: 50 },
  { id: 2, user: 'Jane Smith', date: '2024-07-02 14:30', amount: 100 },
];

const DonationManagement = () => {
  const [donations, setDonations] = useState(mockDonations);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Simulate real-time updates
  useEffect(() => {
    // In production, connect to socket or polling here
  }, []);

  const handleRefund = (id) => {
    setSnackbar({ open: true, message: `Refund initiated for donation #${id}`, severity: 'info' });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', py: 4, px: { xs: 2, sm: 3 } }}>
      <Container maxWidth="lg">
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold', background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Donation Management
        </Typography>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>User Donations</Typography>
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>User</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {donations.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center">No donations found.</TableCell>
                    </TableRow>
                  ) : (
                    donations.map(donation => (
                      <TableRow key={donation.id}>
                        <TableCell>{donation.user}</TableCell>
                        <TableCell>{donation.date}</TableCell>
                        <TableCell align="right">${donation.amount.toFixed(2)}</TableCell>
                        <TableCell align="center">
                          <Button variant="outlined" color="secondary" size="small" onClick={() => handleRefund(donation.id)}>
                            Refund
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
        <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={handleCloseSnackbar}>
          <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default DonationManagement; 