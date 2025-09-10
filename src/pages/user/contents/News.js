import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActionArea,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  InputAdornment,
  Pagination
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { news as newsApi } from '../../../services/api';
import { format } from 'date-fns';

const CATEGORIES = ['announcement', 'update', 'event', 'promotion', 'other'];

const News = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedNews, setSelectedNews] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const fetchNews = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        search: search || undefined,
        category: category || undefined
      };
      const data = await newsApi.getAll(params);
      setNews(data.news);
      setTotalPages(data.totalPages);
      setError('');
    } catch (err) {
      setError('Failed to fetch news');
      console.error('Error fetching news:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [page, search, category]);

  const handleNewsClick = async (newsId) => {
    try {
      const newsItem = await newsApi.getById(newsId);
      setSelectedNews(newsItem);
      setOpenDialog(true);
    } catch (err) {
      setError('Failed to fetch news details');
      console.error('Error fetching news details:', err);
    }
  };

  if (loading && news.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        News & Updates
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={category}
                label="Category"
                onChange={(e) => setCategory(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        {news.map((item) => (
          <Grid item xs={12} sm={6} md={4} key={item._id}>
            <Card>
              <CardActionArea onClick={() => handleNewsClick(item._id)}>
                {item.imageUrl && (
                  <CardMedia
                    component="img"
                    height="140"
                    image={item.imageUrl}
                    alt={item.title}
                  />
                )}
                <CardContent>
                  <Box display="flex" gap={1} mb={1}>
                    <Chip
                      label={item.category}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                    {item.featured && (
                      <Chip
                        label="Featured"
                        size="small"
                        color="secondary"
                        variant="outlined"
                      />
                    )}
                  </Box>
                  <Typography variant="h6" gutterBottom>
                    {item.title}
                  </Typography>
                  {item.subtitle && (
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                      {item.subtitle}
                    </Typography>
                  )}
                  <Typography variant="caption" display="block" color="textSecondary">
                    By {item.author?.firstName} {item.author?.lastName}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {format(new Date(item.publishDate), 'MMM d, yyyy')}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {totalPages > 1 && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(e, value) => setPage(value)}
            color="primary"
          />
        </Box>
      )}

      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
        scroll="paper"
      >
        {selectedNews && (
          <>
            <DialogTitle>
              <Box>
                <Typography variant="h5" gutterBottom>
                  {selectedNews.title}
                </Typography>
                {selectedNews.subtitle && (
                  <Typography variant="subtitle1" color="textSecondary">
                    {selectedNews.subtitle}
                  </Typography>
                )}
                <Box display="flex" gap={1} mt={1}>
                  <Chip
                    label={selectedNews.category}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                  {selectedNews.featured && (
                    <Chip
                      label="Featured"
                      size="small"
                      color="secondary"
                      variant="outlined"
                    />
                  )}
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent dividers>
              {selectedNews.imageUrl && (
                <Box mb={2}>
                  <img
                    src={selectedNews.imageUrl}
                    alt={selectedNews.title}
                    style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }}
                  />
                </Box>
              )}
              <Box mb={2}>
                <Typography variant="caption" display="block" color="textSecondary">
                  By {selectedNews.author?.firstName} {selectedNews.author?.lastName}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Published on {format(new Date(selectedNews.publishDate), 'MMMM d, yyyy')}
                </Typography>
              </Box>
              <div dangerouslySetInnerHTML={{ __html: selectedNews.content }} />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenDialog(false)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default News; 