import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import NavBar from './components/NavBar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerMenu from './pages/CustomerMenu';
import OwnerDashboard from './pages/OwnerDashboard';
import OwnerMenu from './pages/OwnerMenu';
import OwnerOrders from './pages/OwnerOrders';
import OwnerReports from './pages/OwnerReports';
import OwnerTables from './pages/OwnerTables';
import WaiterDashboard from './pages/WaiterDashboard';
import WaiterOrders from './pages/WaiterOrders';
import TrackOrder from './pages/TrackOrder-fixed';
import OwnerTrackOrders from './pages/OwnerTrackOrders';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="App">
            <NavBar />
            <div className="container-fluid mt-4">
              <Routes>
                {/* Home page as default landing page */}
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                
                {/* Auth Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Customer Routes */}
                <Route path="/menu" element={
                  <ProtectedRoute allowedRoles={['CUSTOMER']}>
                    <CustomerMenu />
                  </ProtectedRoute>
                } />
                <Route path="/track-order" element={
                  <ProtectedRoute allowedRoles={['CUSTOMER', 'OWNER']}>
                    <TrackOrder />
                  </ProtectedRoute>
                } />
                
                {/* Owner Routes */}
                <Route path="/owner-dashboard" element={
                  <ProtectedRoute allowedRoles={['OWNER']}>
                    <OwnerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/owner-menu" element={
                  <ProtectedRoute allowedRoles={['OWNER']}>
                    <OwnerMenu />
                  </ProtectedRoute>
                } />
                <Route path="/owner-orders" element={
                  <ProtectedRoute allowedRoles={['OWNER']}>
                    <OwnerOrders />
                  </ProtectedRoute>
                } />
                <Route path="/owner-reports" element={
                  <ProtectedRoute allowedRoles={['OWNER']}>
                    <OwnerReports />
                  </ProtectedRoute>
                } />
                <Route path="/owner-tables" element={
                  <ProtectedRoute allowedRoles={['OWNER']}>
                    <OwnerTables />
                  </ProtectedRoute>
                } />
                <Route path="/owner-track-orders" element={
                  <ProtectedRoute allowedRoles={['OWNER']}>
                    <OwnerTrackOrders />
                  </ProtectedRoute>
                } />
                
                {/* Waiter Routes */}
                <Route path="/waiter-dashboard" element={
                  <ProtectedRoute allowedRoles={['WAITER']}>
                    <WaiterDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/waiter-orders" element={
                  <ProtectedRoute allowedRoles={['WAITER']}>
                    <WaiterOrders />
                  </ProtectedRoute>
                } />
                
                {/* Catch all - redirect to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
