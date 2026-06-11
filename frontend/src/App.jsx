import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PlantDetail from './pages/PlantDetail';
import AddEditPlant from './pages/AddEditPlant';
import Layout from './components/Layout';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/plants/add" element={
            <ProtectedRoute>
              <Layout>
                <AddEditPlant />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/plants/:id" element={
            <ProtectedRoute>
              <Layout>
                <PlantDetail />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/plants/:id/edit" element={
            <ProtectedRoute>
              <Layout>
                <AddEditPlant />
              </Layout>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
