import React from 'react';
import { Box, Typography, Container } from '@mui/material';

const UserProfile = () => {
  return (
    <Box sx={{ py: 4, px: 2 }}>
      <Container maxWidth="lg">
        <Typography variant="h4" sx={{ mb: 4 }}>
          Profile
        </Typography>
        {/* Profile content will be added here */}
      </Container>
    </Box>
  );
};

export default UserProfile;

// Responsive styles for UserProfile
const style = document.createElement('style');
style.innerHTML = `
  @media (max-width: 600px) {
    .MuiContainer-root {
      padding-left: 8px !important;
      padding-right: 8px !important;
    }
    .MuiTypography-h4 {
      font-size: 1.5rem !important;
      margin-bottom: 1.5rem !important;
    }
    .MuiBox-root {
      padding-top: 16px !important;
      padding-bottom: 16px !important;
    }
  }
`;
document.head.appendChild(style); 