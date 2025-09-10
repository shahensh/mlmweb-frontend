import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  CircularProgress,
  Alert,
  Button,
  IconButton
} from '@mui/material';
import {
  PlayCircleOutline,
  CheckCircleOutline,
  ArrowBack
} from '@mui/icons-material';
import { courses as coursesApi } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { useTheme } from '@mui/material/styles';

const CoursePlayer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedModuleIdx, setSelectedModuleIdx] = useState(0);
  const [selectedVideoIdx, setSelectedVideoIdx] = useState(0);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoLoading, setVideoLoading] = useState(false);
  const [completedVideos, setCompletedVideos] = useState([]);
  const theme = useTheme();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Verify access and get course data
        const [courseRes, progressRes] = await Promise.all([
          coursesApi.getOne(id),
          currentUser ? coursesApi.get(`/courses/${id}/progress`) : Promise.resolve({ data: {} })
        ]);
        
        if (!courseRes.data) {
          throw new Error('Course not found');
        }
        
        setCourse(courseRes.data);
        setCompletedVideos(progressRes.data.completedVideos || []);
        
        // Set initial module and video selection
        if (courseRes.data.modules?.length > 0) {
          setSelectedModuleIdx(0);
          setSelectedVideoIdx(0);
        }
      } catch (err) {
        console.error('Error loading course:', err);
        setError(err.response?.data?.message || 'Failed to load course. You may not have access.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [id, currentUser]);

  useEffect(() => {
    if (!course || !course.modules || course.modules.length === 0) return;
    
    const module = course.modules[selectedModuleIdx];
    if (!module || !module.videos || module.videos.length === 0) return;
    
    const video = module.videos[selectedVideoIdx];
    if (!video) return;
    
    setVideoLoading(true);
    try {
      // Get secure video URL from backend
      const videoId = video._id || video.videoFile; // Handle both cases
      setVideoUrl(`/api/courses/${id}/videos/${videoId}`);
    } catch (err) {
      console.error('Error loading video:', err);
      setError('Failed to load video. Please try again.');
    } finally {
      setVideoLoading(false);
    }
  }, [course, selectedModuleIdx, selectedVideoIdx, id]);

  const markVideoCompleted = async () => {
    if (!currentUser) return;
    
    try {
      const module = course.modules[selectedModuleIdx];
      const video = module.videos[selectedVideoIdx];
      const videoId = video._id || video.videoFile;
      
      await coursesApi.post(`/courses/${id}/progress`, {
        videoId,
        completed: true
      });
      
      setCompletedVideos(prev => [...prev, videoId]);
    } catch (err) {
      console.error('Error marking video as completed:', err);
    }
  };

  const handleVideoEnded = () => {
    markVideoCompleted();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
        <Button 
          startIcon={<ArrowBack />}
          onClick={() => navigate('/my-courses')}
          sx={{ mt: 2 }}
        >
          Back to My Courses
        </Button>
      </Box>
    );
  }

  if (!course) {
    return null;
  }

  const module = course.modules[selectedModuleIdx];
  const video = module?.videos[selectedVideoIdx];

  return (
    <Grid container spacing={3} sx={{ p: 3 }}>
      <Grid item xs={12} md={3}>
        <Paper sx={{ p: 2, mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            Course Content
          </Typography>
          <List>
            {course.modules.map((mod, mIdx) => (
              <React.Fragment key={mIdx}>
                <ListItemButton
                  selected={selectedModuleIdx === mIdx}
                  onClick={() => {
                    setSelectedModuleIdx(mIdx);
                    setSelectedVideoIdx(0);
                  }}
                  sx={{ fontWeight: 'bold' }}
                >
                  <ListItemText 
                    primary={`Module ${mIdx + 1}: ${mod.title}`} 
                  />
                </ListItemButton>
                <List component="div" disablePadding>
                  {mod.videos.map((vid, vIdx) => {
                    const isCompleted = completedVideos.includes(vid._id || vid.videoFile);
                    return (
                      <ListItemButton
                        key={vIdx}
                        selected={selectedModuleIdx === mIdx && selectedVideoIdx === vIdx}
                        onClick={() => {
                          setSelectedModuleIdx(mIdx);
                          setSelectedVideoIdx(vIdx);
                        }}
                        sx={{ pl: 4 }}
                      >
                        <ListItemText 
                          primary={
                            <Box display="flex" alignItems="center">
                              {isCompleted ? (
                                <CheckCircleOutline color="success" fontSize="small" sx={{ mr: 1 }} />
                              ) : (
                                <PlayCircleOutline fontSize="small" sx={{ mr: 1 }} />
                              )}
                              {vid.title}
                            </Box>
                          }
                          secondary={vid.duration}
                        />
                      </ListItemButton>
                    );
                  })}
                </List>
              </React.Fragment>
            ))}
          </List>
        </Paper>
      </Grid>
      
      <Grid item xs={12} md={9}>
        <Paper sx={{ p: 2, minHeight: '70vh' }}>
          {videoLoading ? (
            <Box display="flex" justifyContent="center" alignItems="center" height="100%">
              <CircularProgress />
            </Box>
          ) : video ? (
            <>
              <Typography variant="h5" gutterBottom>
                {video.title}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                {video.description}
              </Typography>
              
              <Box mt={3}>
                <video
                  key={videoUrl}
                  src={videoUrl}
                  controls
                  onEnded={handleVideoEnded}
                  style={{
                    width: '100%',
                    maxHeight: '60vh',
                    backgroundColor: '#000',
                    borderRadius: theme.shape.borderRadius
                  }}
                  controlsList="nodownload"
                >
                  Your browser does not support the video tag.
                </video>
              </Box>
              
              <Box mt={3} display="flex" justifyContent="space-between">
                <Button
                  startIcon={<ArrowBack />}
                  onClick={() => navigate('/my-courses')}
                >
                  Back to My Courses
                </Button>
                
                {selectedVideoIdx < module.videos.length - 1 ? (
                  <Button
                    variant="contained"
                    onClick={() => {
                      markVideoCompleted();
                      setSelectedVideoIdx(selectedVideoIdx + 1);
                    }}
                  >
                    Next Video
                  </Button>
                ) : selectedModuleIdx < course.modules.length - 1 ? (
                  <Button
                    variant="contained"
                    onClick={() => {
                      markVideoCompleted();
                      setSelectedModuleIdx(selectedModuleIdx + 1);
                      setSelectedVideoIdx(0);
                    }}
                  >
                    Next Module
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    color="success"
                    onClick={() => {
                      markVideoCompleted();
                      navigate('/my-courses');
                    }}
                  >
                    Complete Course
                  </Button>
                )}
              </Box>
            </>
          ) : (
            <Box display="flex" justifyContent="center" alignItems="center" height="100%">
              <Typography>No video content available.</Typography>
            </Box>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
};

export default CoursePlayer;