import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Avatar,
  Button,
  TextField,
  Divider,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
} from '@mui/material';
import { 
  Edit as EditIcon, 
  Save as SaveIcon, 
  Cancel as CancelIcon, 
  PhotoCamera as PhotoCameraIcon, 
  Lock as LockIcon,
  Delete as DeleteIcon 
} from '@mui/icons-material';
import { adminProfile, adminAuth } from '../../../services/api';

const AdminProfile = () => {
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState({ profile: false, cover: false });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await adminAuth.getCurrentAdmin();
      console.log('Admin profile response:', response);
      setProfile(response);
    } catch (err) {
      console.error('Error fetching profile:', err);
      setSnackbar({ 
        open: true, 
        message: err.response?.data?.message || 'Failed to load profile', 
        severity: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => setEditMode(true);
  
  const handleCancel = () => {
    setEditMode(false);
    fetchProfile();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageLoading({ ...imageLoading, [type]: true });
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await adminProfile.uploadImage(type, formData);
      setProfile(prev => ({
        ...prev,
        [type === 'profile' ? 'profileImage' : 'coverImage']: response[type === 'profile' ? 'profileImage' : 'coverImage']
      }));
      setSnackbar({ 
        open: true, 
        message: `${type === 'profile' ? 'Profile' : 'Cover'} image updated successfully!`, 
        severity: 'success' 
      });
    } catch (err) {
      console.error(`Error uploading ${type} image:`, err);
      setSnackbar({ 
        open: true, 
        message: err.response?.data?.message || `Failed to upload ${type} image`, 
        severity: 'error' 
      });
    } finally {
      setImageLoading({ ...imageLoading, [type]: false });
    }
  };

  const handleDeleteImage = async (type) => {
    setImageLoading({ ...imageLoading, [type]: true });
    try {
      await adminProfile.deleteImage(type);
      setProfile(prev => ({
        ...prev,
        [type === 'profile' ? 'profileImage' : 'coverImage']: null
      }));
      setSnackbar({ 
        open: true, 
        message: `${type === 'profile' ? 'Profile' : 'Cover'} image removed successfully!`, 
        severity: 'success' 
      });
    } catch (err) {
      console.error(`Error deleting ${type} image:`, err);
      setSnackbar({ 
        open: true, 
        message: err.response?.data?.message || `Failed to delete ${type} image`, 
        severity: 'error' 
      });
    } finally {
      setImageLoading({ ...imageLoading, [type]: false });
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const updateData = {
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone
      };
      const updatedProfile = await adminProfile.update(updateData);
      setProfile(updatedProfile);
      setSnackbar({ open: true, message: 'Profile updated successfully!', severity: 'success' });
      setEditMode(false);
    } catch (err) {
      console.error('Error updating profile:', err);
      setSnackbar({ 
        open: true, 
        message: err.response?.data?.message || 'Failed to update profile', 
        severity: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    setPasswordLoading(true);
    try {
      await adminProfile.changePassword(passwords);
      setSnackbar({ open: true, message: 'Password updated successfully!', severity: 'success' });
      setPasswordDialog(false);
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      console.error('Error changing password:', err);
      setSnackbar({ 
        open: true, 
        message: err.response?.data?.message || 'Failed to update password', 
        severity: 'error' 
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!profile) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <Typography color="error">Failed to load profile. Please try again.</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        py: 4,
        px: { xs: 2, sm: 3 },
      }}
    >
      <Container maxWidth="md">
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Paper 
            elevation={0} 
            sx={{ 
              p: 0, 
              borderRadius: 3, 
              mb: 3, 
              overflow: 'hidden', 
              position: 'relative', 
              background: 'linear-gradient(45deg, #ffffff 30%, #f5f5f5 90%)', 
              border: '1px solid', 
              borderColor: 'divider' 
            }}
          >
            {/* Cover Image */}
            <Box 
              sx={{ 
                width: '100%', 
                height: 180, 
                background: profile.coverImage?.url ? 
                  `url(${profile.coverImage.url}) center/cover` : 
                  'grey.200', 
                position: 'relative' 
              }}
            >
              {editMode && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    display: 'flex',
                    gap: 1,
                    zIndex: 2
                  }}
                >
                  <IconButton
                    component="label"
                    sx={{ 
                      bgcolor: 'background.paper',
                      '&:hover': { bgcolor: 'background.paper' }
                    }}
                    disabled={imageLoading.cover}
                  >
                    <PhotoCameraIcon />
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'cover')}
                    />
                  </IconButton>
                  {profile.coverImage && (
                    <IconButton
                      onClick={() => handleDeleteImage('cover')}
                      sx={{ 
                        bgcolor: 'background.paper',
                        '&:hover': { bgcolor: 'background.paper' }
                      }}
                      disabled={imageLoading.cover}
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                  {imageLoading.cover && <CircularProgress size={24} />}
                </Box>
              )}
            </Box>

            {/* Profile Info Section */}
            <Box 
              sx={{ 
                px: 3, 
                pt: 0, 
                pb: 3, 
                mt: -8, 
                display: 'flex', 
                alignItems: 'center' 
              }}
            >
              <Box sx={{ position: 'relative' }}>
                <Avatar 
                  src={profile.profileImage?.url} 
                  sx={{ 
                    width: 120, 
                    height: 120, 
                    border: '4px solid white', 
                    boxShadow: 2,
                    bgcolor: 'primary.main',
                    fontSize: '2.5rem',
                    mr: 3
                  }}
                >
                  {profile.firstName?.[0]}
                </Avatar>
                {editMode && (
                  <Box 
                    sx={{ 
                      position: 'absolute',
                      bottom: 0,
                      right: 12,
                      display: 'flex',
                      gap: 0.5
                    }}
                  >
                    <IconButton 
                      component="label" 
                      size="small"
                      sx={{ 
                        bgcolor: 'background.paper',
                        '&:hover': { bgcolor: 'background.paper' }
                      }}
                      disabled={imageLoading.profile}
                    >
                      <PhotoCameraIcon fontSize="small" />
                      <input 
                        type="file" 
                        accept="image/*" 
                        hidden 
                        onChange={(e) => handleImageUpload(e, 'profile')} 
                      />
                    </IconButton>
                    {profile.profileImage && (
                      <IconButton
                        onClick={() => handleDeleteImage('profile')}
                        size="small"
                        sx={{ 
                          bgcolor: 'background.paper',
                          '&:hover': { bgcolor: 'background.paper' }
                        }}
                        disabled={imageLoading.profile}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    )}
                    {imageLoading.profile && <CircularProgress size={20} />}
                  </Box>
                )}
              </Box>

              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {profile.firstName} {profile.lastName}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {profile.email}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {profile.phone} • Administrator
                </Typography>
                {profile.createdAt && (
                  <Typography variant="body2" color="text.secondary">
                    Member since {new Date(profile.createdAt).toLocaleDateString()}
                  </Typography>
                )}
              </Box>
            </Box>

            {/* Profile Details Section */}
            <Box sx={{ px: 3, pb: 3 }}>
              <Paper 
                elevation={0} 
                sx={{ 
                  p: 3, 
                  borderRadius: 2,
                  bgcolor: 'background.default'
                }}
              >
                <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6">Profile Details</Typography>
                  {!editMode ? (
                    <Button
                      startIcon={<EditIcon />}
                      onClick={handleEdit}
                      variant="contained"
                      color="primary"
                    >
                      Edit Profile
                    </Button>
                  ) : (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        startIcon={<CancelIcon />}
                        onClick={handleCancel}
                        variant="outlined"
                        color="error"
                      >
                        Cancel
                      </Button>
                      <Button
                        startIcon={<SaveIcon />}
                        onClick={handleSave}
                        variant="contained"
                        color="primary"
                      >
                        Save Changes
                      </Button>
                    </Box>
                  )}
                </Box>

                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="First Name"
                      name="firstName"
                      value={profile.firstName || ''}
                      onChange={handleChange}
                      fullWidth
                      disabled={!editMode}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Last Name"
                      name="lastName"
                      value={profile.lastName || ''}
                      onChange={handleChange}
                      fullWidth
                      disabled={!editMode}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Email"
                      name="email"
                      value={profile.email || ''}
                      onChange={handleChange}
                      fullWidth
                      disabled={!editMode}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Phone"
                      name="phone"
                      value={profile.phone || ''}
                      onChange={handleChange}
                      fullWidth
                      disabled={!editMode}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      startIcon={<LockIcon />}
                      onClick={() => setPasswordDialog(true)}
                      variant="outlined"
                      color="primary"
                    >
                      Change Password
                    </Button>
                  </Grid>
                </Grid>
              </Paper>
            </Box>
          </Paper>
        )}

        {/* Password Change Dialog */}
        <Dialog open={passwordDialog} onClose={() => setPasswordDialog(false)}>
          <DialogTitle>Change Password</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Current Password"
              type="password"
              fullWidth
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            />
            <TextField
              margin="dense"
              label="New Password"
              type="password"
              fullWidth
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPasswordDialog(false)} color="error">
              Cancel
            </Button>
            <Button 
              onClick={handlePasswordChange} 
              color="primary"
              disabled={passwordLoading}
            >
              {passwordLoading ? <CircularProgress size={24} /> : 'Change Password'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          message={snackbar.message}
          severity={snackbar.severity}
        />
      </Container>
    </Box>
  );
};

export default AdminProfile; 