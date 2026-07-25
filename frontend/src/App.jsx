import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import Home from './pages/Home';
import BookList from './pages/BookList';
import BookDetail from './pages/BookDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminBooks from './pages/admin/AdminBooks';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCategories from './pages/admin/AdminCategories';
import AdminPublishers from './pages/admin/AdminPublishers';
import AdminAuthors from './pages/admin/AdminAuthors';
import AdminSuppliers from './pages/admin/AdminSuppliers';
import AdminBookSupplies from './pages/admin/AdminBookSupplies';
import AdminSalesAnalytics from './pages/admin/AdminSalesAnalytics';
import SalerDashboard from './pages/SalerDashboard';

function ProtectedRoute({ children, adminOnly, salerOrAdmin }) {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const role = user?.role === 'seller' ? 'saler' : user?.role;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  if (adminOnly && role !== 'admin') return <Navigate to="/" replace />;
  if (salerOrAdmin && !['admin', 'saler'].includes(role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
          <Routes>
            {/* Admin dashboard – no customer header; must be before "/" so /admin doesn't match "/" */}
            <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="books" element={<AdminBooks />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="publishers" element={<AdminPublishers />} />
              <Route path="authors" element={<AdminAuthors />} />
              <Route path="suppliers" element={<AdminSuppliers />} />
              <Route path="book-supplies" element={<AdminBookSupplies />} />
              <Route path="sales-analytics" element={<AdminSalesAnalytics />} />
            </Route>

            {/* Saler dashboard */}
            <Route path="/saler" element={<ProtectedRoute salerOrAdmin><SalerDashboard /></ProtectedRoute>} />

            {/* Customer website – header/navbar/footer */}
            <Route path="/" element={<CustomerLayout />}>
              <Route index element={<Home />} />
              <Route path="books" element={<BookList />} />
              <Route path="books/:id" element={<BookDetail />} />
              <Route path="cart" element={<Cart />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
              <Route path="reset-password" element={<ResetPassword />} />
              <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
              <Route path="orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
              <Route path="orders/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
              <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  );
}
