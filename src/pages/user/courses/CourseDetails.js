import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  CircularProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { courses as coursesApi } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [purchased, setPurchased] = useState(false);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [purchaseError, setPurchaseError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch course details
        const courseRes = await coursesApi.getOne(id);
        setCourse(courseRes.data);
        
        // Check purchase status if user is logged in
        if (currentUser) {
          try {
            const purchaseRes = await coursesApi.get(`/courses/${id}/purchase-status`);
            setPurchased(purchaseRes.data.purchased);
          } catch (purchaseErr) {
            console.error('Error checking purchase status:', purchaseErr);
            setPurchased(false);
          }
        }
      } catch (err) {
        console.error('Error fetching course:', err);
        setError(err.response?.data?.message || 'Failed to load course details.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [id, currentUser]);

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleBuy = async () => {
    if (!currentUser) {
      navigate('/login', { state: { from: `/contents/courses/${id}` } });
      return;
    }

    setPurchaseLoading(true);
    setPurchaseError('');

    try {
      const res = await loadRazorpay();
      if (!res) {
        setPurchaseError('Razorpay SDK failed to load');
        setPurchaseLoading(false);
        return;
      }
      // 1. Create Razorpay order on backend
      const { data: { razorpayOrder } } = await coursesApi.createOrder(id);

      // 2. Open Razorpay checkout
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: course.title,
        description: course.description,
        order_id: razorpayOrder.id,
        handler: async function (response) {
          // 3. Verify payment on backend
          try {
            await coursesApi.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              courseId: id
            });
            setPurchased(true);
          } catch (err) {
            setPurchaseError('Payment verification failed.');
          }
        },
        prefill: {
          name: currentUser?.firstName + ' ' + currentUser?.lastName,
          email: currentUser?.email,
          contact: currentUser?.phone,
        },
        theme: { color: '#556cd6' }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setPurchaseError('Failed to initiate payment. Please try again.');
    } finally {
      setPurchaseLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="40vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
        <Button onClick={() => navigate('/courses')} sx={{ mt: 2 }}>
          Back to Courses
        </Button>
      </Box>
    );
  }

  if (!course) {
    return null;
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      <Card>
        {course.thumbnail && (
          <CardMedia
            component="img"
            height="340"
            image={course.thumbnail}
            alt={course.title}
          />
        )}
        <CardContent>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            {course.title}
          </Typography>
          
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            <Chip label={course.level} color="primary" />
            <Typography variant="body1" color="text.secondary">
              Duration: {course.duration}
            </Typography>
            <Typography variant="h5" color="primary">
              ₹{course.price}
            </Typography>
          </Box>
          
          <Typography variant="body1" paragraph>
            {course.description}
          </Typography>
          
          <Divider sx={{ my: 3 }} />
          
          <Typography variant="h5" gutterBottom>
            Course Curriculum
          </Typography>
          
          {course.modules?.length > 0 ? (
            course.modules.map((module, idx) => (
              <Accordion key={idx} defaultExpanded={idx === 0}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography fontWeight="bold">
                    Module {idx + 1}: {module.title}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {module.description && (
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {module.description}
                    </Typography>
                  )}
                  <List>
                    {module.videos?.length > 0 ? (
                      module.videos.map((video, vIdx) => (
                        <ListItem key={vIdx} alignItems="flex-start">
                          <ListItemText
                            primary={`Video ${vIdx + 1}: ${video.title}`}
                            secondary={
                              <>
                                {video.description && <span>{video.description}<br/></span>}
                                {video.duration && <span>Duration: {video.duration}<br/></span>}
                                {video.videoFile ? (
                                  <video
                                    width="320"
                                    height="180"
                                    controls
                                    src={`/${video.videoFile.replace(/\\/g, '/').replace(/\\/g, '/')}`}
                                    style={{ marginTop: 8 }}
                                  >
                                    Your browser does not support the video tag.
                                  </video>
                                ) : (
                                  <span style={{ color: 'red' }}>No video file available.</span>
                                )}
                              </>
                            }
                          />
                        </ListItem>
                      ))
                    ) : (
                      <ListItem>
                        <ListItemText primary="No videos in this module yet." />
                      </ListItem>
                    )}
                  </List>
                </AccordionDetails>
              </Accordion>
            ))
          ) : (
            <Typography>No modules added yet.</Typography>
          )}
          
          <Box mt={4} display="flex" justifyContent="center">
            {purchased ? (
              <Button
                variant="contained"
                color="success"
                size="large"
                onClick={() => navigate(`/my-courses/${course._id}`)}
                sx={{ px: 6, py: 1.5 }}
              >
                Go to Course
              </Button>
            ) : (
              <Button
                variant="contained"
                color="primary"
                size="large"
                onClick={handleBuy}
                disabled={purchaseLoading}
                sx={{ px: 6, py: 1.5 }}
              >
                {purchaseLoading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Enroll Now'
                )}
              </Button>
            )}
            {purchaseError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {purchaseError}
              </Alert>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CourseDetails;