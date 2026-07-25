import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminTopBar({ title = 'Dashboard' }) {
  const { user } = useAuth();

  return (
    <header className="admin-topbar">
      <h1 className="page-title font-heading">{title}</h1>
      <div className="topbar-actions">
        <Link to="/" className="btn btn-admin-outline btn-sm">View Store</Link>
        <div className="admin-user">
          <span>{user?.name || 'Admin'}</span>
          <span className="badge bg-primary">{user?.role || 'admin'}</span>
        </div>
      </div>
    </header>
  );
}
