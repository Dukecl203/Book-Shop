import { Link } from 'react-router-dom';
import { Card, Button } from 'antd';
import { HeartOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

export default function BookCard({ book, showFavorite = false, isFavorite = false, onFavoriteToggle }) {
  const { add } = useCart();
  const { addToast } = useToast();

  const handleAddCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (book.stock_quantity > 0) {
      add(book, 1);
      addToast('Added to cart');
    }
  };

  const cover = (
    <Link to={`/books/${book._id}`} style={{ display: 'block', position: 'relative', aspectRatio: '2/3', background: '#f0f0f0', overflow: 'hidden' }}>
      {book.cover_image ? (
        <img src={book.cover_image} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>No cover</div>
      )}
      {showFavorite && (
        <Button
          type="text"
          icon={<HeartOutlined style={{ color: isFavorite ? '#c24' : undefined }} />}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onFavoriteToggle?.(book._id); }}
          style={{ position: 'absolute', top: 8, right: 8, color: isFavorite ? '#c24' : 'rgba(0,0,0,0.45)' }}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        />
      )}
      {book.featured && (
        <span style={{ position: 'absolute', top: 8, left: 8, background: '#C89B3C', color: '#1F2933', padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>Featured</span>
      )}
    </Link>
  );

  return (
    <Card hoverable cover={cover} style={{ height: '100%' }}>
      <Card.Meta
        title={<Link to={`/books/${book._id}`} style={{ color: 'inherit' }}><span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{book.title}</span></Link>}
        description={
          <>
            <div style={{ color: '#666', fontSize: 13 }}>{book.authors?.length ? book.authors.map((a) => a?.name).filter(Boolean).join(', ') : '—'}</div>
            <div style={{ fontWeight: 700, color: '#6B4F3A', marginTop: 4 }}>${Number(book.price).toFixed(2)}</div>
            <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
              <Link to={`/books/${book._id}`}><Button size="small">View</Button></Link>
              {book.stock_quantity > 0 && <Button type="primary" size="small" icon={<ShoppingCartOutlined />} onClick={handleAddCart}>Add to cart</Button>}
            </div>
          </>
        }
      />
    </Card>
  );
}
