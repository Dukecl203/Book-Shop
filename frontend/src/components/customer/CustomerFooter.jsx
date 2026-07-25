import { Link } from 'react-router-dom';

export default function CustomerFooter() {
  return (
    <footer className="footer-cultural">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <div className="footer-brand playfair mb-3">The Old Library</div>
            <p className="small opacity-85">A modern cultural bookstore. Discover stories that matter.</p>
          </div>
          <div className="col-md-2">
            <h6 className="text-uppercase small fw-bold mb-3 opacity-75">Explore</h6>
            <ul className="list-unstyled small">
              <li><Link to="/books">All Books</Link></li>
              <li><Link to="/books?featured=true">Featured</Link></li>
              <li><Link to="/books?sort=newest">New Arrivals</Link></li>
            </ul>
          </div>
          <div className="col-md-2">
            <h6 className="text-uppercase small fw-bold mb-3 opacity-75">Account</h6>
            <ul className="list-unstyled small">
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Register</Link></li>
              <li><Link to="/orders">My Orders</Link></li>
            </ul>
          </div>
          <div className="col-md-2">
            <h6 className="text-uppercase small fw-bold mb-3 opacity-75">Contact</h6>
            <p className="small opacity-85">contact@oldlibrary.com</p>
          </div>
        </div>
        <div className="pt-4 mt-4 border-top border-secondary border-opacity-25">
          <p className="small text-center opacity-75 mb-0">&copy; {new Date().getFullYear()} The Old Library</p>
        </div>
      </div>
    </footer>
  );
}
