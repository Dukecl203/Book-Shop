import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { categories } from '../../api';

export default function CustomerNavbar() {
  const { user, logout, isAdmin, isSalerOrAdmin } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [collapseOpen, setCollapseOpen] = useState(false);
  const [categoriesList, setCategoriesList] = useState([]);

  useEffect(() => {
    categories.list().then((r) => setCategoriesList(r.data.data || []));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/books?search=${encodeURIComponent(search.trim())}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };
  const role = user?.role === 'seller' ? 'saler' : user?.role;

  return (
    <nav className="navbar navbar-expand-lg navbar-cultural navbar-dark">
      <div className="container">
        <Link className="navbar-brand playfair" to="/">The Old Library</Link>
        <button
          className="navbar-toggler border-0"
          type="button"
          onClick={() => setCollapseOpen(!collapseOpen)}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse ${collapseOpen ? 'show' : ''}`}>
          <form className="d-flex me-auto my-2 my-lg-0" onSubmit={handleSearch} style={{ maxWidth: 340 }}>
            <input
              className="form-control me-2 navbar-search-input"
              type="search"
              placeholder="Search books..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn btn-gold btn-sm" type="submit">Search</button>
          </form>
          <ul className="navbar-nav align-items-lg-center">
            <li className="nav-item"><Link className="nav-link" to="/books" onClick={() => setCollapseOpen(false)}>Browse</Link></li>
            <li className="nav-item dropdown">
              <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">Categories</a>
              <ul className="dropdown-menu dropdown-menu-dark">
                <li><Link className="dropdown-item" to="/books" onClick={() => setCollapseOpen(false)}>All books</Link></li>
                <li><Link className="dropdown-item" to="/books?featured=true" onClick={() => setCollapseOpen(false)}>Featured</Link></li>
                {categoriesList.length > 0 && <li><hr className="dropdown-divider" /></li>}
                {categoriesList.map((c) => (
                  <li key={c._id}><Link className="dropdown-item" to={`/books?category=${c._id}`} onClick={() => setCollapseOpen(false)}>{c.name}</Link></li>
                ))}
              </ul>
            </li>
            {user && (
              <>
                {role === 'customer' && (
                  <>
                    <li className="nav-item"><Link className="nav-link" to="/favorites" onClick={() => setCollapseOpen(false)}>Favorites</Link></li>
                    <li className="nav-item"><Link className="nav-link" to="/orders" onClick={() => setCollapseOpen(false)}>My Orders</Link></li>
                  </>
                )}
                {isSalerOrAdmin && <li className="nav-item"><Link className="nav-link" to="/saler" onClick={() => setCollapseOpen(false)}>Saler Dashboard</Link></li>}
                {isAdmin && <li className="nav-item"><Link className="nav-link" to="/admin" onClick={() => setCollapseOpen(false)}>Admin</Link></li>}
              </>
            )}
            <li className="nav-item">
              <Link className="nav-link position-relative" to="/cart" onClick={() => setCollapseOpen(false)}>
                Cart
                {totalItems > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark">{totalItems}</span>
                )}
              </Link>
            </li>
            {user ? (
              <li className="nav-item dropdown">
                <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                  {user.name} <small style={{ opacity: 0.75 }}>({role || 'unknown'})</small>
                </a>
                <ul className="dropdown-menu dropdown-menu-dark">
                  <li><Link className="dropdown-item" to="/profile" onClick={() => setCollapseOpen(false)}>Profile</Link></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><button type="button" className="dropdown-item text-warning" onClick={handleLogout}>Logout</button></li>
                </ul>
              </li>
            ) : (
              <>
                <li className="nav-item"><Link className="nav-link" to="/login" onClick={() => setCollapseOpen(false)}>Login</Link></li>
                <li className="nav-item"><Link className="btn btn-gold btn-sm ms-2" to="/register" onClick={() => setCollapseOpen(false)}>Register</Link></li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
