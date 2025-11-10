import React from 'react';
import { BrowserRouter as Router, Route, Routes, Outlet } from 'react-router-dom';

import { AuthProvider } from './contexts/AuthContext';
import { SnackbarProvider } from './contexts/SnackbarContext';

import ProtectedRoute from './components/ProtectedRoute';
import { Box } from '@mui/material';

// Layouts
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminLayout from './layouts/AdminLayout';

// Pages
import Home from './pages/Home/Home';
import Rooms from './pages/Rooms/Rooms';
// [추가] 방금 생성한 RoomDetail 컴포넌트 임포트
import RoomDetail from './pages/Rooms/Rooms-sub/RoomDetail'; 
import Booking from './pages/Booking';
import Login from './pages/Login';
import Register from './pages/Register';
import MyPage from './pages/MyPage';
import Dining from './pages/Dining/Dining';
import Facilities from './pages/Facilities/Facilities';
import Directions from './pages/Directions/Directions';
import FindUsername from './pages/FindUsername';
import FindPassword from './pages/FindPassword';
import Reviews from './pages/Reviews';
import Payment from './pages/Payment';
import FaqPage from './pages/FaqPage/FaqPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage/PrivacyPolicyPage';
import TermsAndConditionsPage from './pages/TermsAndConditionsPage/TermsAndConditionsPage';

// Facility Detail Pages
import SwimmingPoolPage from './pages/Facilities/Facilities-sub/SwimmingPoolPage';
import FitnessCenterPage from './pages/Facilities/Facilities-sub/FitnessCenterPage';
import SpaPage from './pages/Facilities/Facilities-sub/SpaPage';
import BusinessCenterPage from './pages/Facilities/Facilities-sub/BusinessCenterPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import RoomManagement from './pages/admin/RoomManagementFixed';
import GuestManagement from './pages/admin/GuestManagement';
import ReservationManagement from './pages/admin/ReservationManagement';
import AdminReports from './pages/admin/AdminReports';
import AdminNotifications from './pages/admin/AdminNotifications';

const MainLayout = () => (
  <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
    <Navbar />
    <Box component="main" sx={{ flexGrow: 1 }}>
      <Outlet />
    </Box>
    <Footer />
  </Box>
);

const App = () => {
  return (
    <AuthProvider>
      <SnackbarProvider>
        <Router>
          <Routes>
            {/* 고객용 사이트 라우트: MainLayout을 공유하는 페이지들을 중첩시킵니다. */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/rooms" element={<Rooms />} />
              {/* [추가] 객실 상세 페이지를 위한 동적 라우트 */}
              <Route path="/rooms/:roomId" element={<RoomDetail />} />
              
              <Route path="/booking" element={<Booking />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dining" element={<Dining />} />
              <Route path="/facilities" element={<Facilities />} />
              <Route path="/directions" element={<Directions />} />
              <Route path="/find-username" element={<FindUsername />} />
              <Route path="/find-password" element={<FindPassword />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/payment" element={<Payment />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsAndConditionsPage />} />
              <Route path="/facilities/swimming-pool" element={<SwimmingPoolPage />} />
              <Route path="/facilities/fitness-center" element={<FitnessCenterPage />} />
              <Route path="/facilities/spa" element={<SpaPage />} />
              <Route path="/facilities/business-center" element={<BusinessCenterPage />} />
            </Route>

            {/* 보호된 사용자 페이지 라우트 (로그인 필요) */}
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/mypage" element={<MyPage />} />
              </Route>
            </Route>

            {/* 관리자 사이트 라우트 (어드민 권한 필요) */}
            <Route element={<ProtectedRoute requireAdmin={true} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="rooms" element={<RoomManagement />} />
                <Route path="guests" element={<GuestManagement />} />
                <Route path="reservations" element={<ReservationManagement />} />
                <Route path="reports" element={<AdminReports />} />
                  <Route path="notifications" element={<AdminNotifications />} />
              </Route>
            </Route>

          </Routes>
        </Router>
      </SnackbarProvider>
    </AuthProvider>
  );
};

export default App;