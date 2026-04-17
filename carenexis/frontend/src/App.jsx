import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import HealthInput from './pages/HealthInput';
import Hospitals from './pages/Hospitals';
import Alerts from './pages/Alerts';
import Profile from './pages/Profile';
import Reports from './pages/Reports';
import DoctorDashboard from './pages/DoctorDashboard';
import CaregiverDashboard from './pages/CaregiverDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Senior — role: senior */}
      <Route path="/dashboard" element={
        <ProtectedRoute role="senior">
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="health-input" element={<HealthInput />} />
        <Route path="hospitals" element={<Hospitals />} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Caregiver — role: caregiver */}
      <Route path="/caregiver" element={
        <ProtectedRoute role="caregiver">
          <CaregiverDashboard />
        </ProtectedRoute>
      } />
      <Route path="/caregiver/reports" element={
        <ProtectedRoute role="caregiver">
          <Reports />
        </ProtectedRoute>
      } />
      <Route path="/caregiver/profile" element={
        <ProtectedRoute role="caregiver">
          <Profile />
        </ProtectedRoute>
      } />

      {/* Doctor — role: doctor */}
      <Route path="/doctor" element={
        <ProtectedRoute role="doctor">
          <DoctorDashboard />
        </ProtectedRoute>
      } />
      <Route path="/doctor/profile" element={
        <ProtectedRoute role="doctor">
          <Profile />
        </ProtectedRoute>
      } />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
