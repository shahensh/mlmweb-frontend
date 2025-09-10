import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { Box, CircularProgress } from '@mui/material';

// Layouts
import UserLayout from './layouts/UserLayout';
import AdminLayout from './layouts/AdminLayout';

// Auth components
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// User pages
import Dashboard from './pages/user/Dashboard';
import Profile from './pages/user/Profile';
import Wallet from './pages/user/Wallet';
import Team from './pages/user/Team';
import Achievements from './pages/user/Achievements';
import Referrals from './pages/user/Referrals';
import Mailbox from './pages/user/Mailbox';
import Settings from './pages/user/Settings';
import Performance from './pages/user/Performance';
import Network from './pages/user/Network';
import Shopping from './pages/user/Shopping';
import Store from './pages/user/Store';
import Payouts from './pages/user/Payouts';
import Home from './pages/user/Home';
import MatrixView from './pages/user/network/MatrixView';
import ReferralsView from './pages/user/network/ReferralsView';
import Contents from './pages/user/contents/Contents';
import Courses from './pages/user/contents/Courses';
import Webinars from './pages/user/contents/Webinars';
import Resources from './pages/user/contents/Resources';
import Faq from './pages/user/contents/Faq';
import News from './pages/user/contents/News';
import Help from './pages/user/Help';
import Membership from './pages/user/membership/Membership';
import Donations from './pages/user/Donations';
import UserOrderHistory from './pages/user/OrderHistory';
import Cart from './pages/user/Cart';
import UserFaq from './pages/user/contents/Faq';
import UserQnA from './pages/user/contents/QnA';
import CourseList from './pages/user/courses/CourseList';
import CourseDetails from './pages/user/courses/CourseDetails';
import MyCourses from './pages/user/courses/MyCourses';
import CoursePlayer from './pages/user/courses/CoursePlayer';

// Admin pages
import AdminDashboard from './pages/admin/dashboard/Dashboard';
import UserManagement from './pages/admin/users/UserManagement';
import AdminEWallet from './pages/admin/EWallet';
import OrderHistory from './pages/admin/orders/OrderHistory';
import AdminProfile from './pages/admin/profile/AdminProfile';
import DonationManagement from './pages/admin/DonationManagement';
import AdminStore from './pages/admin/store/Store';

// Network pages
import NetworkTreeView from './pages/admin/network/TreeView';
import ReferralMembers from './pages/admin/network/ReferralMembers';

// Tools pages
import UploadMaterial from './pages/admin/tools/UploadMaterial';
import ToolsLeads from './pages/admin/tools/Leads';
import FAQ from './pages/admin/tools/FAQ';
import AdminNews from './pages/admin/tools/News';
import AdminCourses from './pages/admin/tools/Courses';
import AdminWebinars from './pages/admin/tools/Webinars';
import AdminCalls from './pages/admin/tools/Calls';
import AdminQnA from './pages/admin/tools/QnA';
import AdminResources from './pages/admin/tools/Resources';
import Support from './pages/admin/tools/Support';
import QnA from './pages/admin/tools/QnA';

// Settings pages
import GeneralSettings from './pages/admin/settings/General';
import SecuritySettings from './pages/admin/settings/Security';
import EmailSettings from './pages/admin/settings/Email';
import PaymentSettings from './pages/admin/settings/Payment';
import MembershipControls from './pages/admin/membership/MembershipControls';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/home" replace />;
  }
  return children;
};

const AdminRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }
  if (!currentUser || currentUser.role !== 'admin') {
    return <Navigate to="/home" replace />;
  }
  return children;
};

const RoleBasedRedirect = () => {
  const { currentUser, loading } = useAuth();
  if (loading) return null;
  if (!currentUser) return <Navigate to="/home" replace />;
  if (currentUser.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/dashboard" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Role-based redirect for root */}
      <Route path="/" element={<RoleBasedRedirect />} />
      {/* All main pages inside UserLayout for sidebar/navbar visibility */}
      <Route path="/" element={<UserLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="home" element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Signup />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="reset-password/:token" element={<ResetPassword />} />
        {/* Protected user pages */}
        <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
        <Route path="team" element={<ProtectedRoute><Team /></ProtectedRoute>} />
        <Route path="achievements" element={<ProtectedRoute><Achievements /></ProtectedRoute>} />
        <Route path="referrals" element={<ProtectedRoute><Referrals /></ProtectedRoute>} />
        <Route path="mailbox" element={<ProtectedRoute><Mailbox /></ProtectedRoute>} />
        <Route path="settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="performance" element={<ProtectedRoute><Performance /></ProtectedRoute>} />
        <Route path="matrix">
          <Route index element={<ProtectedRoute><MatrixView /></ProtectedRoute>} />
          <Route path="referrals" element={<ProtectedRoute><ReferralsView /></ProtectedRoute>} />
        </Route>
        <Route path="shopping" element={<Shopping />} />
        <Route path="store" element={<Store />} />
        <Route path="payouts" element={<ProtectedRoute><Payouts /></ProtectedRoute>} />
        <Route path="contents">
          <Route index element={<Contents />} />
          <Route path="courses" element={<CourseList />} />
          <Route path="courses/:id" element={<CourseDetails />} />
          <Route path="webinars" element={<Webinars />} />
          <Route path="resources" element={<Resources />} />
          <Route path="faq" element={<UserFaq />} />
          <Route path="news" element={<News />} />
          <Route path="qna" element={<UserQnA />} />
        </Route>
        <Route path="help" element={<Help />} />
        <Route path="membership" element={<ProtectedRoute><Membership /></ProtectedRoute>} />
        <Route path="donations" element={<Donations />} />
        <Route path="orders" element={<ProtectedRoute><UserOrderHistory /></ProtectedRoute>} />
        <Route path="cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
        <Route path="my-courses" element={<ProtectedRoute><MyCourses /></ProtectedRoute>} />
        <Route path="my-courses/:id" element={<ProtectedRoute><CoursePlayer /></ProtectedRoute>} />
      </Route>

      {/* Admin Routes (protected) */}
      <Route path="/admin" element={
        <AdminRoute>
          <AdminLayout />
        </AdminRoute>
      }>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="e-wallet" element={<AdminEWallet />} />
        <Route path="store" element={<AdminStore />} />
        <Route path="orders" element={<OrderHistory />} />
        <Route path="profile" element={<AdminProfile />} />
        {/* Network Routes */}
        <Route path="network">
          <Route index element={<Navigate to="/admin/network/tree" replace />} />
          <Route path="tree" element={<NetworkTreeView />} />
          <Route path="referrals" element={<ReferralMembers />} />
        </Route>
        {/* Tools Routes */}
        <Route path="tools">
          <Route index element={<Navigate to="/admin/tools/upload" replace />} />
          <Route path="upload" element={<UploadMaterial />} />
          <Route path="leads" element={<ToolsLeads />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="news" element={<AdminNews />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="webinars" element={<AdminWebinars />} />
          <Route path="calls" element={<AdminCalls />} />
          <Route path="qna" element={<QnA />} />
          <Route path="resources" element={<AdminResources />} />
          <Route path="support" element={<Support />} />
        </Route>
        {/* Settings Routes */}
        <Route path="settings" element={<Navigate to="/admin/settings/general" replace />} />
        <Route path="settings/general" element={<GeneralSettings />} />
        <Route path="settings/security" element={<SecuritySettings />} />
        <Route path="settings/email" element={<EmailSettings />} />
        <Route path="settings/payment" element={<PaymentSettings />} />
        <Route path="membership" element={<MembershipControls />} />
        <Route path="donations" element={<DonationManagement />} />
      </Route>

      {/* 404 Route */}
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
};

export default AppRoutes; 