import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { books } from '../../api';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

export default function BestSellersCarousel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { add } = useCart();
  const { addToast } = useToast();

  useEffect(() => {
    books.bestsellers().then((r) => { setItems(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleAddCart = (e, book) => {
    e.preventDefault();
    if (book.stock_quantity > 0) {
      add(book, 1);
      addToast('Added to cart');
    }
  };

  if (loading) {
    return (
      <div className="bestsellers-carousel bestsellers-skeleton">
        <div className="carousel-skeleton-card">
          <div className="skeleton" style={{ width: 180, height: 260, borderRadius: 12 }} />
          <div className="ms-4 flex-grow-1">
            <div className="skeleton mb-2" style={{ height: 28, width: '70%' }} />
            <div className="skeleton mb-2" style={{ height: 18, width: '50%' }} />
            <div className="skeleton" style={{ height: 24, width: 80 }} />
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="bestsellers-section mb-5">
      <h2 className="section-title font-title mb-4">Top 5 Best Sellers</h2>
      <div id="bestsellersCarousel" className="carousel slide carousel-modern" data-bs-ride="carousel" data-bs-interval="5000">
        <div className="carousel-indicators">
          {items.map((_, i) => (
            <button key={i} type="button" data-bs-target="#bestsellersCarousel" data-bs-slide-to={i} className={i === 0 ? 'active' : ''} aria-label={`Slide ${i + 1}`} />
          ))}
        </div>
        <div className="carousel-inner rounded-4 overflow-hidden">
          {items.map((book, index) => (
            <div key={book._id} className={`carousel-item ${index === 0 ? 'active' : ''}`}>
              <Link to={`/books/${book._id}`} className="bestsellers-slide-link">
                <div className="bestsellers-slide">
                  <div className="bestsellers-slide-cover">
                    {book.cover_image ? (
                      <img src={book.cover_image} alt={book.title} />
                    ) : (
                      <div className="bestsellers-slide-placeholder">No cover</div>
                    )}
                  </div>
                  <div className="bestsellers-slide-content">
                    <span className="bestsellers-badge">#{index + 1} Best Seller</span>
                    <h3 className="bestsellers-title font-title">{book.title}</h3>
                    <p className="bestsellers-author">{book.authors?.length ? book.authors.map((a) => a?.name).filter(Boolean).join(', ') : 'Unknown author'}</p>
                    <p className="bestsellers-price">${Number(book.price).toFixed(2)}</p>
                    <div className="bestsellers-actions">
                      <span className="btn btn-gold btn-sm">View details</span>
                      <button type="button" className="btn btn-primary-vintage btn-sm" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAddCart(e, book); }} disabled={!(book.stock_quantity > 0)}>Add to cart</button>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
        <button className="carousel-control-prev" type="button" data-bs-target="#bestsellersCarousel" data-bs-slide="prev">
          <span className="carousel-control-prev-icon" aria-hidden="true" />
          <span className="visually-hidden">Previous</span>
        </button>
        <button className="carousel-control-next" type="button" data-bs-target="#bestsellersCarousel" data-bs-slide="next">
          <span className="carousel-control-next-icon" aria-hidden="true" />
          <span className="visually-hidden">Next</span>
        </button>
      </div>
    </section>
  );
}
