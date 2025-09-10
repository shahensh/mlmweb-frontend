import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  CircularProgress,
  Alert,
  TextField,
  InputAdornment,
} from '@mui/material';
import { content as contentApi } from '../../../services/api';
import SearchIcon from '@mui/icons-material/Search';

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const fetchResources = async () => {
    try {
      setLoading(true);
      const response = await contentApi.getAll({ type: 'resource' });
      setResources(Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      setError('Failed to load resources.');
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const filteredResources = resources.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    (r.tags && r.tags.join(' ').toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Downloadable Resources
      </Typography>
      <TextField
        fullWidth
        placeholder="Search resources..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="40vh">
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : filteredResources.length === 0 ? (
        <Alert severity="info">No resources found.</Alert>
      ) : (
        <Grid container spacing={3}>
          {filteredResources.map(resource => (
            <Grid item xs={12} sm={6} md={4} key={resource._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    {resource.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {resource.description}
                  </Typography>
                  {resource.tags && resource.tags.length > 0 && (
                    <Typography variant="caption" color="primary.main">
                      Tags: {resource.tags.join(', ')}
                    </Typography>
                  )}
                </CardContent>
                <CardActions>
                  <Button
                    variant="contained"
                    color="primary"
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    fullWidth
                  >
                    Download / View
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default Resources; 