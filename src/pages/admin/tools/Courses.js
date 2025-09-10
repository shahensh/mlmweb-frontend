import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Stack,
  useTheme,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Input,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  VideoLibrary as VideoIcon
} from '@mui/icons-material';
import { courses as coursesApi } from '../../../services/api';

const AdminCourses = () => {
  const theme = useTheme();
  const [courses, setCourses] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    level: 'Beginner',
    duration: '',
    thumbnail: null,
    modules: []
  });
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [detailsCourse, setDetailsCourse] = useState(null);
  const [isFree, setIsFree] = useState(false);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const data = await coursesApi.getAll();
      setCourses(data);
      setFormError('');
    } catch (error) {
      setFormError('Failed to fetch courses. Please try again.');
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleOpenDialog = (course) => {
    setCurrentCourse(course);
    setFormData(course ? {
      ...course,
      modules: course.modules || []
    } : {
      title: '',
      description: '',
      price: '',
      level: 'Beginner',
      duration: '',
      thumbnail: null,
      modules: []
    });
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setCurrentCourse(null);
    setFormData({
      title: '',
      description: '',
      price: '',
      level: 'Beginner',
      duration: '',
      thumbnail: null,
      modules: []
    });
    setFormError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 5 * 1024 * 1024) {
      setFormError('Thumbnail size should be less than 5MB');
      return;
    }
    setFormData(prev => ({ ...prev, thumbnail: file }));
  };

  const handleAddModule = () => {
    setFormData(prev => ({
      ...prev,
      modules: [...prev.modules, {
        title: '',
        description: '',
        videos: [],
        order: prev.modules.length
      }]
    }));
  };

  const handleModuleChange = (index, field, value) => {
    const updatedModules = [...formData.modules];
    updatedModules[index] = {
      ...updatedModules[index],
      [field]: value
    };
    setFormData(prev => ({ ...prev, modules: updatedModules }));
  };

  const handleAddVideo = (moduleIndex) => {
    const updatedModules = [...formData.modules];
    updatedModules[moduleIndex].videos.push({
      title: '',
      description: '',
      videoFile: null,
      duration: '',
      order: updatedModules[moduleIndex].videos.length
    });
    setFormData(prev => ({ ...prev, modules: updatedModules }));
  };

  const handleVideoChange = (moduleIndex, videoIndex, field, value) => {
    const updatedModules = [...formData.modules];
    // Special handling for file uploads
    if (field === 'videoFile') {
      const file = value.target.files[0];
      if (file) {
        // Removed 50MB size check
        updatedModules[moduleIndex].videos[videoIndex][field] = file;
      }
    } else {
      updatedModules[moduleIndex].videos[videoIndex][field] = value;
    }
    setFormData(prev => ({ 
      ...prev, 
      modules: updatedModules 
    }));
  };

  const handleRemoveModule = (moduleIndex) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.filter((_, idx) => idx !== moduleIndex)
    }));
  };

  const handleSave = async () => {
    // Validation
    if (!formData.title.trim()) {
      setFormError('Course title is required');
      return;
    }
    if (!formData.description.trim()) {
      setFormError('Course description is required');
      return;
    }
    if (!isFree && (!formData.price || isNaN(formData.price))) {
      setFormError('Valid price is required');
      return;
    }
    if (!formData.duration) {
      setFormError('Duration is required');
      return;
    }
    // New validation: Require at least one module
    if (!formData.modules || formData.modules.length === 0) {
      setFormError('At least one module is required');
      return;
    }

    for ( let m = 0; m < formData.modules.length; m++) {
      const module = formData.modules[m];
      if (!module.title.trim()) {
        setFormError(`Module ${m + 1} title is required`);
        return;
      }
      // Skip video validation if module has no videos
      if (!module.videos || module.videos.length === 0) {
        continue;
      }
      for (let v = 0; v < module.videos.length; v++) {
        const video = module.videos[v];
        // Skip validation for videos that are completely empty
        if (!video.title.trim() && !video.videoFile && !video._id) {
          continue;
        }
        if (!video.title.trim()) {
          setFormError(`Video ${v + 1} in Module ${m + 1} title is required`);
          return;
        }
        // Only validate file if it's a new video (no existing path)
        if (!video._id && !video.videoFile) {
          setFormError(`Video ${v + 1} in Module ${m + 1} file is required`);
          return;
        }
      }
    }

    try {
      setSaving(true);
      const formDataToSend = new FormData();
      
      // Append basic fields
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('level', formData.level);
      formDataToSend.append('duration', formData.duration);

      // Append thumbnail if exists
      if (formData.thumbnail) {
        formDataToSend.append('thumbnail', formData.thumbnail);
      }

      // Process modules and videos
      formData.modules.forEach((module, moduleIndex) => {
        formDataToSend.append(`modules[${moduleIndex}][title]`, module.title);
        if (module.description) {
          formDataToSend.append(`modules[${moduleIndex}][description]`, module.description);
        }

        module.videos.forEach((video, videoIndex) => {
          formDataToSend.append(`modules[${moduleIndex}][videos][${videoIndex}][title]`, video.title);
          if (video.description) {
            formDataToSend.append(`modules[${moduleIndex}][videos][${videoIndex}][description]`, video.description);
          }
          if (video.duration) {
            formDataToSend.append(`modules[${moduleIndex}][videos][${videoIndex}][duration]`, video.duration);
          }
          if (video._id) {
            formDataToSend.append(`modules[${moduleIndex}][videos][${videoIndex}][_id]`, video._id);
          }

          // Only append file if it's a new File object
          if (video.videoFile instanceof File) {
            formDataToSend.append(
              `modules[${moduleIndex}][videos][${videoIndex}][videoFile]`,
              video.videoFile
            );
          } else if (video.videoFile && typeof video.videoFile === 'string') {
            // Keep existing file path
            formDataToSend.append(
              `modules[${moduleIndex}][videos][${videoIndex}][videoFilePath]`,
              video.videoFile
            );
          }
        });
      });

      // Make API call
      if (currentCourse) {
        await coursesApi.update(currentCourse._id, formDataToSend);
      } else {
        await coursesApi.create(formDataToSend);
      }
      
      fetchCourses();
      handleCloseDialog();
    } catch (error) {
      console.error('Save error:', error);
      setFormError(error.response?.data?.message || 'Failed to save course. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      await coursesApi.delete(id);
      fetchCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Course Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog(null)}
        >
          Add Course
        </Button>
      </Stack>

      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {courses.map((course) => (
            <Grid item xs={12} sm={6} md={4} key={course._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                {course.thumbnail && (
                  <Box
                    component="img"
                    src={course.thumbnail}
                    alt={course.title}
                    sx={{ width: '100%', height: 200, objectFit: 'cover' }}
                  />
                )}
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" gutterBottom>
                    {course.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {course.description}
                  </Typography>
                  <Typography variant="subtitle2" color="primary">
                    ₹{course.price}
                  </Typography>
                  <Typography variant="caption" display="block">
                    Level: {course.level}
                  </Typography>
                  <Typography variant="caption" display="block">
                    Duration: {course.duration}
                  </Typography>
                  {/* Show modules and videos */}
                  {course.modules && course.modules.length > 0 && (
                    <Box mt={2}>
                      <Typography variant="subtitle1" fontWeight="bold">Modules:</Typography>
                      {course.modules.map((module, mIdx) => (
                        <Box key={mIdx} ml={2} mb={1}>
                          <Typography variant="subtitle2">{module.title}</Typography>
                          <Typography variant="body2" color="text.secondary">{module.description}</Typography>
                          {module.videos && module.videos.length > 0 && (
                            <Box ml={2} mt={1}>
                              <Typography variant="body2" fontWeight="bold">Videos:</Typography>
                              {module.videos.map((video, vIdx) => (
                                <Box key={vIdx} ml={2} mb={1}>
                                  <Typography variant="body2">• {video.title} {video.duration && `(${video.duration})`}</Typography>
                                  <Typography variant="caption" color="text.secondary">{video.description}</Typography>
                                  {video.videoFile ? (
                                    <video
                                      width="220"
                                      height="120"
                                      controls
                                      src={`/${video.videoFile.replace(/\\/g, '/').replace(/\\/g, '/')}`}
                                      style={{ marginTop: 8 }}
                                    >
                                      Your browser does not support the video tag.
                                    </video>
                                  ) : (
                                    <span style={{ color: 'red' }}>No video file available.</span>
                                  )}
                                </Box>
                              ))}
                            </Box>
                          )}
                        </Box>
                      ))}
                    </Box>
                  )}
                </CardContent>
                <CardActions>
                  <IconButton onClick={() => handleOpenDialog(course)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(course._id)} color="error">
                    <DeleteIcon />
                  </IconButton>
                  <Button size="small" onClick={() => { setDetailsCourse(course); setDetailsDialogOpen(true); }}>
                    View Details
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog 
        open={dialogOpen} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        scroll="paper"
      >
        <DialogTitle>
          {currentCourse ? 'Edit Course' : 'Add New Course'}
        </DialogTitle>
        <DialogContent dividers>
          {formError && <Alert severity="error" sx={{ mb: 2 }}>{formError}</Alert>}
          <Stack spacing={3} sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Course Title *"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Description *"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  fullWidth
                  multiline
                  rows={4}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Type *</InputLabel>
                  <Select
                    name="type"
                    value={isFree ? 'Free' : 'Paid'}
                    onChange={e => {
                      setIsFree(e.target.value === 'Free');
                      setFormData(prev => ({ ...prev, price: e.target.value === 'Free' ? 0 : prev.price }));
                    }}
                    label="Type *"
                  >
                    <MenuItem value="Paid">Paid</MenuItem>
                    <MenuItem value="Free">Free</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Price *"
                  name="price"
                  type="number"
                  value={formData.price}
                  onChange={handleChange}
                  fullWidth
                  inputProps={{ min: 0 }}
                  disabled={isFree}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Level *</InputLabel>
                  <Select
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                    label="Level *"
                  >
                    <MenuItem value="Beginner">Beginner</MenuItem>
                    <MenuItem value="Intermediate">Intermediate</MenuItem>
                    <MenuItem value="Advanced">Advanced</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Duration *"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  fullWidth
                  placeholder="e.g., 10 hours"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box>
                  <Typography variant="body2" gutterBottom>
                    Thumbnail Image *
                  </Typography>
                  <Input
                    type="file"
                    onChange={handleThumbnailChange}
                    accept="image/*"
                    inputProps={{ multiple: false }}
                  />
                  {formData.thumbnail && !(formData.thumbnail instanceof File) && (
                    <Box mt={1}>
                      <Typography variant="caption">Current: {formData.thumbnail}</Typography>
                    </Box>
                  )}
                </Box>
              </Grid>
            </Grid>

            <Box>
              <Typography variant="h6" gutterBottom>
                Course Modules
              </Typography>
              {formData.modules.map((module, moduleIndex) => (
                <Accordion key={moduleIndex} defaultExpanded>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography sx={{ fontWeight: 'bold' }}>
                      {module.title || `Module ${moduleIndex + 1}`}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Stack spacing={2}>
                      <TextField
                        label="Module Title *"
                        value={module.title}
                        onChange={(e) => handleModuleChange(moduleIndex, 'title', e.target.value)}
                        fullWidth
                      />
                      <TextField
                        label="Module Description"
                        value={module.description}
                        onChange={(e) => handleModuleChange(moduleIndex, 'description', e.target.value)}
                        fullWidth
                        multiline
                        rows={2}
                      />
                      <Box>
                        <Typography variant="subtitle1" gutterBottom>
                          Videos
                        </Typography>
                        {module.videos.map((video, videoIndex) => (
                          <Card key={videoIndex} sx={{ mb: 2, p: 2 }}>
                            <Stack spacing={2}>
                              <TextField
                                label="Video Title *"
                                value={video.title}
                                onChange={(e) => handleVideoChange(moduleIndex, videoIndex, 'title', e.target.value)}
                                fullWidth
                              />
                              <TextField
                                label="Video Description"
                                value={video.description}
                                onChange={(e) => handleVideoChange(moduleIndex, videoIndex, 'description', e.target.value)}
                                fullWidth
                                multiline
                                rows={2}
                              />
                              <Box>
                                <Typography variant="body2" gutterBottom>
                                  Video File *
                                </Typography>
                                <Input
                                  type="file"
                                  onChange={(e) => handleVideoChange(moduleIndex, videoIndex, 'videoFile', e)}
                                  accept="video/*"
                                />
                                {video.videoFile && !(video.videoFile instanceof File) && (
                                  <Typography variant="caption">Current: {video.videoFile}</Typography>
                                )}
                              </Box>
                              <TextField
                                label="Duration"
                                value={video.duration}
                                onChange={(e) => handleVideoChange(moduleIndex, videoIndex, 'duration', e.target.value)}
                                placeholder="e.g., 10:30"
                                fullWidth
                              />
                            </Stack>
                          </Card>
                        ))}
                        <Button
                          startIcon={<VideoIcon />}
                          onClick={() => handleAddVideo(moduleIndex)}
                          sx={{ mt: 1 }}
                        >
                          Add Video
                        </Button>
                      </Box>
                      <Button
                        color="error"
                        size="small"
                        onClick={() => handleRemoveModule(moduleIndex)}
                        sx={{ mt: 2 }}
                      >
                        Remove Module
                      </Button>
                    </Stack>
                  </AccordionDetails>
                </Accordion>
              ))}
              <Button
                startIcon={<AddIcon />}
                onClick={handleAddModule}
                sx={{ mt: 2 }}
              >
                Add Module
              </Button>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} variant="contained" disabled={saving}>
            {saving ? <CircularProgress size={24} /> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={detailsDialogOpen}
        onClose={() => setDetailsDialogOpen(false)}
        maxWidth="md"
        fullWidth
        scroll="paper"
      >
        <DialogTitle>Course Details</DialogTitle>
        <DialogContent dividers>
          {detailsCourse && (
            <Box>
              <Typography variant="h5" fontWeight="bold" gutterBottom>{detailsCourse.title}</Typography>
              <Typography variant="body1" paragraph>{detailsCourse.description}</Typography>
              <Typography variant="subtitle1">Price: ₹{detailsCourse.price}</Typography>
              <Typography variant="subtitle2">Level: {detailsCourse.level}</Typography>
              <Typography variant="subtitle2">Duration: {detailsCourse.duration}</Typography>
              {detailsCourse.thumbnail && (
                <Box mt={2}>
                  <Typography variant="subtitle2">Thumbnail:</Typography>
                  <img src={detailsCourse.thumbnail} alt="thumbnail" style={{ width: 200, borderRadius: 8 }} />
                </Box>
              )}
              {detailsCourse.modules && detailsCourse.modules.length > 0 && (
                <Box mt={3}>
                  <Typography variant="h6">Modules</Typography>
                  {detailsCourse.modules.map((module, mIdx) => (
                    <Box key={mIdx} ml={2} mb={2}>
                      <Typography variant="subtitle1">{module.title}</Typography>
                      <Typography variant="body2" color="text.secondary">{module.description}</Typography>
                      {module.videos && module.videos.length > 0 && (
                        <Box ml={2} mt={1}>
                          <Typography variant="body2" fontWeight="bold">Videos:</Typography>
                          {module.videos.map((video, vIdx) => (
                            <Box key={vIdx} ml={2} mb={1}>
                              <Typography variant="body2">• {video.title} {video.duration && `(${video.duration})`}</Typography>
                              <Typography variant="caption" color="text.secondary">{video.description}</Typography>
                              {video.videoFile ? (
                                <video
                                  width="220"
                                  height="120"
                                  controls
                                  src={`/${video.videoFile.replace(/\\/g, '/').replace(/\\/g, '/')}`}
                                  style={{ marginTop: 8 }}
                                >
                                  Your browser does not support the video tag.
                                </video>
                              ) : (
                                <span style={{ color: 'red' }}>No video file available.</span>
                              )}
                            </Box>
                          ))}
                        </Box>
                      )}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminCourses;