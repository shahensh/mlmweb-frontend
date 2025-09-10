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
import { useAuth } from '../../../contexts/AuthContext';

const MyCourses = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyCourses = async () => {
      if (!currentUser) {
        setLoading(false);
        setPurchases([]);
        return;
      }
      try {
        setLoading(true);
        const res = await coursesApi.get('/courses/my/purchases');
        setPurchases(res.data);
        setError('');
      } catch (err) {
        setError('Failed to load your courses.');
      } finally {
        setLoading(false);
      }
    };
    fetchMyCourses();
  }, [currentUser]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        My Courses
      </Typography>
      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && !error && (
        <Grid container spacing={3}>
          {purchases.length > 0 ? (
            purchases.map((purchase) => {
              const course = purchase.courseId;
              if (!course) return null;
              return (
                <Grid item xs={12} sm={6} md={4} key={course._id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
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
                    </CardContent>
                    <Button
                      variant="contained"
                      sx={{ m: 2 }}
                      onClick={() => navigate(`/my-courses/${course._id}`)}
                    >
                      Continue Learning
                    </Button>
                  </Card>
                </Grid>
              );
            })
          ) : (
            <Grid item xs={12}>
              <Typography>You have not purchased any courses yet.</Typography>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  );
};

export default MyCourses; 