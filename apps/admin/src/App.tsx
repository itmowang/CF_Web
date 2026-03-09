import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PendingDomains from './pages/PendingDomains';
import Users from './pages/Users';
import Cloudflare from './pages/Cloudflare';
import ReservedPrefixes from './pages/ReservedPrefixes';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/domains/pending" element={<PendingDomains />} />
            <Route path="/users" element={<Users />} />
            <Route path="/cloudflare" element={<Cloudflare />} />
            <Route path="/reserved-prefixes" element={<ReservedPrefixes />} />
          </Route>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
