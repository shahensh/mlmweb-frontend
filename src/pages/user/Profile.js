import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Avatar,
  Button,
  Stack,
  Chip,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useTheme,
  Tabs,
  Tab,
  TextField,
  CircularProgress,
  Alert,
  InputAdornment,
  IconButton,
} from '@mui/material';
import {
  Person,
  Group,
  EmojiEvents,
  TrendingUp,
  AccountBalanceWallet,
  Star,
  CalendarToday,
  LocationOn,
  Phone,
  Email,
  PhotoCamera,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { users } from '../../services/api';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import TwitterIcon from '@mui/icons-material/Twitter';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import LanguageIcon from '@mui/icons-material/Language';
import { Navigate } from 'react-router-dom';

const Profile = () => {
  const theme = useTheme();
  const { currentUser, setCurrentUser } = useAuth();
  const [tab, setTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [form, setForm] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 234 567 8900',
    location: 'New York, USA',
    password: '',
    newPassword: '',
    confirmPassword: '',
    bankName: '',
    accountNumber: '',
    ifsc: '',
    defaultSetting: 'email',
    dateOfBirth: null,
    gender: '',
    bio: '',
    socialLinks: {},
  });
  const [loading, setLoading] = useState(true);

  const handleTabChange = (e, v) => {
    setTab(v);
    setSuccess('');
    setError('');
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePhotoChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      try {
        setSaving(true);
        setError('');
        const result = await users.uploadProfilePhoto(e.target.files[0]);
        setPhoto(result.photoUrl);
        setSuccess('Profile photo updated successfully');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to upload photo');
      } finally {
        setSaving(false);
      }
    }
  };

  const handleCoverImageChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      try {
        setSaving(true);
        setError('');
        const result = await users.uploadCoverImage(e.target.files[0]);
        setCoverImage(result.coverUrl);
        setSuccess('Cover image updated successfully');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to upload cover image');
      } finally {
        setSaving(false);
      }
    }
  };

  const handleSocialLinkChange = (e) => {
    setForm({
      ...form,
      socialLinks: {
        ...form.socialLinks,
        [e.target.name]: e.target.value,
      },
    });
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const user = await users.getProfile();
        setForm({
          name: user.firstName + ' ' + user.lastName,
          email: user.email,
          phone: user.phone || '',
          location: user.location || '',
          password: '',
          newPassword: '',
          confirmPassword: '',
          defaultSetting: 'email',
          dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth) : null,
          gender: user.gender || '',
          bio: user.bio || '',
          socialLinks: user.socialLinks || {},
        });
        setPhoto(user.photo || null);
        setCoverImage(user.coverImage || null);
        setLoading(false);
      } catch (err) {
        setError('Failed to load profile');
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (currentUser?.role === 'admin') {
    return <Navigate to="/admin/profile" replace />;
  }

  const handleSave = async (section) => {
    setSaving(true);
    setSuccess('');
    setError('');
    try {
      if (section === 'Personal info' || section === 'Photo' || section === 'Cover Image' || section === 'Bio' || section === 'Social Links') {
        const [firstName, ...lastArr] = form.name.split(' ');
        const lastName = lastArr.join(' ');
        const res = await users.updateProfile({
          firstName,
          lastName,
          email: form.email,
          phone: form.phone,
          location: form.location,
          photo: photo || undefined,
          dateOfBirth: form.dateOfBirth,
          gender: form.gender,
          bio: form.bio,
          coverImage: coverImage || undefined,
          socialLinks: form.socialLinks,
        });
        setSuccess('Profile updated successfully!');
        setCurrentUser({ ...currentUser, ...res.user });
      } else if (section === 'Password') {
        if (!form.password || !form.newPassword || !form.confirmPassword) {
          setError('Please fill in all password fields');
          setSaving(false);
          return;
        }
        if (form.newPassword !== form.confirmPassword) {
          setError('New passwords do not match');
          setSaving(false);
          return;
        }
        await users.changePassword({
          currentPassword: form.password,
          newPassword: form.newPassword,
        });
        setSuccess('Password updated successfully!');
      } else if (section === 'Profile settings') {
        setSuccess('Settings updated!');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update');
    }
    setSaving(false);
  };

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
          <Paper elevation={0} sx={{ p: 0, borderRadius: 3, mb: 3, overflow: 'hidden', position: 'relative', background: 'linear-gradient(45deg, #ffffff 30%, #f5f5f5 90%)', border: '1px solid', borderColor: 'divider' }}>
            {/* Cover Image */}
            <Box sx={{ width: '100%', height: 180, background: coverImage ? `url(${coverImage}) center/cover` : theme.palette.grey[200], position: 'relative' }}>
              <input accept="image/*" style={{ display: 'none' }} id="cover-image-upload" type="file" onChange={handleCoverImageChange} />
              <label htmlFor="cover-image-upload">
                <Button variant="contained" component="span" size="small" sx={{ position: 'absolute', top: 16, right: 16, zIndex: 2 }}>Change Cover</Button>
              </label>
            </Box>
            {/* Avatar and Info */}
            <Box sx={{ px: 3, pt: 0, pb: 3, mt: -8, display: 'flex', alignItems: 'center' }}>
              <Avatar src={photo} sx={{ width: 120, height: 120, border: '4px solid white', boxShadow: 2, bgcolor: theme.palette.primary.main, fontSize: '2.5rem', mr: 3 }}>
                {form.name[0]}
              </Avatar>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>{form.name}</Typography>
                <Typography variant="body1" color="text.secondary">{form.email}</Typography>
                {currentUser?.userId && (
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 600, letterSpacing: 1, mt: 0.5 }}>
                    User ID: {currentUser.userId}
                  </Typography>
                )}
                <Typography variant="body2" color="text.secondary">{form.phone} • {form.location}</Typography>
              </Box>
            </Box>
            {/* Tabs and tab content go here, inside Paper */}
            <Tabs value={tab} onChange={handleTabChange} sx={{ mt: 3, mb: 2 }} variant="scrollable" scrollButtons="auto">
              <Tab label="Personal Info" />
              <Tab label="Bio & Social" />
              <Tab label="Password" />
              <Tab label="Profile Settings" />
            </Tabs>
            {tab === 0 && (
              <Box component="form" sx={{ mt: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}><TextField label="Name" name="name" value={form.name} onChange={handleChange} fullWidth /></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Email" name="email" value={form.email} onChange={handleChange} fullWidth /></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Phone" name="phone" value={form.phone} onChange={handleChange} fullWidth /></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Location" name="location" value={form.location} onChange={handleChange} fullWidth /></Grid>
                  <Grid item xs={12} sm={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DatePicker
                        label="Date of Birth"
                        value={form.dateOfBirth}
                        onChange={(date) => setForm({ ...form, dateOfBirth: date })}
                        renderInput={(params) => <TextField {...params} fullWidth />}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      label="Gender"
                      name="gender"
                      value={form.gender}
                      onChange={handleChange}
                      fullWidth
                      SelectProps={{ native: true }}
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </TextField>
                  </Grid>
                </Grid>
                <Button variant="contained" sx={{ mt: 3 }} onClick={() => handleSave('Personal info')} disabled={saving}>{saving ? <CircularProgress size={22} /> : 'Save Changes'}</Button>
                {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}
                {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
              </Box>
            )}
            {tab === 1 && (
              <Box component="form" sx={{ mt: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      label="Profile Bio"
                      name="bio"
                      value={form.bio}
                      onChange={handleChange}
                      fullWidth
                      multiline
                      rows={3}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>Social Links</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          label="Facebook"
                          name="facebook"
                          value={form.socialLinks?.facebook || ''}
                          onChange={handleSocialLinkChange}
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          label="Twitter"
                          name="twitter"
                          value={form.socialLinks?.twitter || ''}
                          onChange={handleSocialLinkChange}
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          label="LinkedIn"
                          name="linkedin"
                          value={form.socialLinks?.linkedin || ''}
                          onChange={handleSocialLinkChange}
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          label="Instagram"
                          name="instagram"
                          value={form.socialLinks?.instagram || ''}
                          onChange={handleSocialLinkChange}
                          fullWidth
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
                <Button variant="contained" sx={{ mt: 3 }} onClick={() => handleSave('Bio & Social')} disabled={saving}>
                  {saving ? <CircularProgress size={22} /> : 'Save Changes'}
                </Button>
                {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}
                {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
              </Box>
            )}
            {tab === 2 && (
              <Box component="form" sx={{ mt: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField 
                      label="Current Password" 
                      name="password" 
                      type={showPassword ? 'text' : 'password'} 
                      value={form.password} 
                      onChange={handleChange} 
                      fullWidth 
                      InputProps={{ 
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => setShowPassword((s) => !s)}>
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        )
                      }} 
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField 
                      label="New Password" 
                      name="newPassword" 
                      type={showPassword ? 'text' : 'password'} 
                      value={form.newPassword} 
                      onChange={handleChange} 
                      fullWidth 
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField 
                      label="Confirm New Password" 
                      name="confirmPassword" 
                      type={showPassword ? 'text' : 'password'} 
                      value={form.confirmPassword} 
                      onChange={handleChange} 
                      fullWidth 
                    />
                  </Grid>
                </Grid>
                <Button variant="contained" sx={{ mt: 3 }} onClick={() => handleSave('Password')} disabled={saving}>
                  {saving ? <CircularProgress size={22} /> : 'Update Password'}
                </Button>
                {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}
                {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
              </Box>
            )}
            {tab === 3 && (
              <Box component="form" sx={{ mt: 2 }}>
                <TextField 
                  select 
                  label="Default Notification Method" 
                  name="defaultSetting" 
                  value={form.defaultSetting} 
                  onChange={handleChange} 
                  fullWidth 
                  SelectProps={{ native: true }} 
                  sx={{ mb: 2 }}
                >
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                  <option value="push">Push Notification</option>
                </TextField>
                <Button variant="contained" sx={{ mt: 1 }} onClick={() => handleSave('Profile settings')} disabled={saving}>
                  {saving ? <CircularProgress size={22} /> : 'Save Settings'}
                </Button>
                {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}
                {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
              </Box>
            )}
          </Paper>
        )}
      </Container>
    </Box>
  );
};

export default Profile; 