import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BusinessDashboard from './pages/BusinessDashboard';
import CreateOrderPage from './pages/CreateOrderPage';
import FactoryDashboard from './pages/FactoryDashboard';
import ProductionDashboard from './pages/ProductionDashboard';

export default function App() {
  return (
    <AuthProvider>
      <AppDataProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/business" element={<BusinessDashboard />} />
            <Route path="/business/orders/new" element={<CreateOrderPage />} />
            <Route path="/factory" element={<FactoryDashboard />} />
            <Route path="/production" element={<ProductionDashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppDataProvider>
    </AuthProvider>
  );
}

