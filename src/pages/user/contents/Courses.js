import React, { useState, useEffect } from 'react';
import { Box, Typography, Grid, Card, CardContent, Button, CircularProgress, Alert, Link, Paper } from '@mui/material';
import { School } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { content as contentApi } from '../../../services/api';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const theme = useTheme();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const response = await contentApi.getAll({ type: 'course' });
        setCourses(response.data);
        setError('');
      } catch (err) {
        setError('Failed to load courses. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 3, mb: 3, backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(10px)' }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Available Courses
        </Typography>
        <Typography variant="body1" color="text.secondary" mb={3}>
          Expand your knowledge with our curated list of courses. Click "Go to Course" to view the material.
        </Typography>
      </Paper>

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      
      {!loading && !error && (
        <Grid container spacing={3}>
          {courses.length > 0 ? (
            courses.map((course) => (
              <Grid item xs={12} sm={6} md={4} key={course._id}>
                <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                   <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 140, bgcolor: theme.palette.grey[200] }}>
                     <School sx={{ fontSize: 60, color: theme.palette.primary.main }} />
                   </Box>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>{course.title}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ my: 2 }}>
                      {course.description}
                    </Typography>
                    <Typography variant="subtitle1" color="primary" sx={{ mb: 1 }}>
                      {course.price ? `₹${course.price}` : 'Contact for Price'}
                    </Typography>
                  </CardContent>
                  <Box sx={{ p: 2, display: 'flex', gap: 1 }}>
                    <Button 
                      variant="contained" 
                      component={Link}
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      fullWidth
                      disabled={!course.url}
                    >
                      Go to Course
                    </Button>
                    <Button 
                      variant="outlined"
                      color="success"
                      fullWidth
                      onClick={() => alert('Buy functionality coming soon!')}
                    >
                      Buy
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Typography>No courses available at the moment. Please check back later.</Typography>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  );
};

export default Courses; 