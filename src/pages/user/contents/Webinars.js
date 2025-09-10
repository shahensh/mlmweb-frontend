import React, { useState, useEffect } from 'react';
import { Box, Typography, Grid, Card, CardContent, Button, CircularProgress, Alert, Link, Paper, Chip, Stack } from '@mui/material';
import { Event, Link as LinkIcon } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import format from 'date-fns/format';
import isPast from 'date-fns/isPast';
import { content as contentApi } from '../../../services/api';

const Webinars = () => {
  const [webinars, setWebinars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const theme = useTheme();

  useEffect(() => {
    const fetchWebinars = async () => {
      try {
        setLoading(true);
        const response = await contentApi.getAll({ type: 'webinar' });
        // Defensive: fallback to [] if not an array
        const webinarsArr = Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : [];
        // Sort webinars by date, upcoming first
        const sorted = webinarsArr.sort((a, b) => new Date(a.date) - new Date(b.date));
        setWebinars(sorted);
        setError('');
      } catch (err) {
        setError('Failed to load webinars. Please try again later.');
        setWebinars([]); // Defensive: ensure it's always an array
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchWebinars();
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 3, mb: 3, backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(10px)' }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Upcoming & Past Webinars
        </Typography>
        <Typography variant="body1" color="text.secondary" mb={3}>
          Join our live webinars to learn from experts and stay updated.
        </Typography>
      </Paper>

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      
      {!loading && !error && (
        <Grid container spacing={3}>
          {webinars.length > 0 ? (
            webinars.map((webinar) => {
              const status = webinar.date && isPast(new Date(webinar.date)) ? 'Past' : 'Upcoming';
              return (
                <Grid item xs={12} sm={6} md={4} key={webinar._id}>
                  <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>{webinar.title}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ my: 2 }}>
                        {webinar.description}
                      </Typography>
                       <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                         <Event fontSize="small" color="action" />
                         <Typography variant="body2">{webinar.date ? format(new Date(webinar.date), 'PPP') : 'No Date'}</Typography>
                      </Stack>
                      <Chip label={status} color={status === 'Upcoming' ? 'success' : 'default'} size="small" />
                    </CardContent>
                    <Box sx={{ p: 2 }}>
                      {status === 'Upcoming' && webinar.url ? (
                         <Button 
                           variant="contained" 
                           component={Link}
                           href={webinar.url}
                           target="_blank"
                           rel="noopener noreferrer"
                           fullWidth
                           startIcon={<LinkIcon />}
                         >
                           Join Webinar
                         </Button>
                      ) : (
                         <Button variant="outlined" fullWidth disabled>
                           {status === 'Upcoming' ? 'Link not available' : 'Webinar has ended'}
                         </Button>
                      )}
                    </Box>
                  </Card>
                </Grid>
              );
            })
          ) : (
            <Grid item xs={12}>
              <Typography>No webinars scheduled at the moment. Please check back later.</Typography>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  );
};

export default Webinars; 