/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { AdminLayout } from './components/AdminLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/admin/Dashboard';
import InventoryList from './pages/admin/InventoryList';
import ItemForm from './pages/admin/ItemForm';
import CalendarPage from './pages/admin/CalendarPage';
import PublicFicha from './pages/PublicFicha';
import PublicCalendar from './pages/PublicCalendar';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/ficha/:id" element={<PublicFicha />} />
          <Route path="/disponibilidad" element={<PublicCalendar />} />
          
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="inventario" element={<InventoryList />} />
            <Route path="nuevo" element={<ItemForm />} />
            <Route path="editar/:id" element={<ItemForm />} />
            <Route path="calendario" element={<CalendarPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
