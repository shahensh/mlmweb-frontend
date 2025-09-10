import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  CircularProgress,
  Alert
} from '@mui/material';
import { courses as coursesApi } from '../../../services/api';

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const response = await coursesApi.getAll();
        setCourses(Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : []);
        setError('');
      } catch (err) {
        setError('Failed to load courses. Please try again later.');
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        All Courses
      </Typography>
      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && !error && (
        <Grid container spacing={3}>
          {courses.length > 0 ? (
            courses.map((course) => (
              <Grid item xs={12} sm={6} md={4} key={course._id}>
                <Card
                  sx={{ cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column' }}
                  onClick={() => navigate(`/contents/courses/${course._id}`)}
                >
                  {course.thumbnail && (
                    <CardMedia
                      component="img"
                      height="180"
                      image={course.thumbnail}
                      alt={course.title}
                    />
                  )}
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" gutterBottom>{course.title}</Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {course.description?.slice(0, 80)}{course.description?.length > 80 ? '...' : ''}
                    </Typography>
                    <Typography variant="subtitle2" color="primary">
                      ₹{course.price}
                    </Typography>
                    <Typography variant="caption" display="block">
                      Level: {course.level}
                    </Typography>
                  </CardContent>
                  <Button variant="contained" sx={{ m: 2 }} onClick={e => { e.stopPropagation(); navigate(`/contents/courses/${course._id}`); }}>
                    View Details
                  </Button>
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

export default CourseList; 