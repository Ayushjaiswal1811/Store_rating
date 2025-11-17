import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import StoreList from './pages/StoreList';
import StorePage from './pages/StorePage';

// Admin pages
import AdminDashboard from './admin/AdminDashboard';
import AdminHome from './admin/AdminHome';
import AddStore from './admin/AddStore';
import AddUser from './admin/AddUser';
import ManageStores from './admin/ManageStores';
import ManageUsers from './admin/ManageUsers';

import Header from './components/Header';
import { setAuthToken } from './api/api';

function App() {
  useEffect(() => {
    const token = localStorage.getItem('token');
    setAuthToken(token);
  }, []);

  return (
    <div>
      <Header />

      <main className="p-5">
        <Routes>

          {/* Public Routes */}
          <Route path="/" element={<StoreList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/stores/:id" element={<StorePage />} />

          {/* Admin Nested Routes */}
          <Route path="/admin" element={<AdminDashboard />}>
            <Route index element={<AdminHome />} />
            <Route path="add-store" element={<AddStore />} />
            <Route path="add-user" element={<AddUser />} />
            <Route path="stores" element={<ManageStores />} />
            <Route path="users" element={<ManageUsers />} />
          </Route>

          {/* 404 Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
