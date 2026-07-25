import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Row, Col, Button, Typography, Card, Skeleton, Form, Input, Rate, Empty } from 'antd';
import { HeartOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { books as booksApi, reviews, favorites as favoritesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import BookCard from '../components/customer/BookCard';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const containerStyle = { maxWidth: 1200, margin: '0 auto', padding: '0 16px' };

export default function BookDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { add } = useCart();
  const { addToast } = useToast();
  const [book, setBook] = useState(null);
  const [reviewList, setReviewList] = useState([]);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [showSample, setShowSample] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();

  useEffect(() => {
    Promise.all([
      booksApi.get(id).then((r) => r.data.data),
      reviews.byBook(id).then((r) => r.data.data || []),
    ]).then(([b, revs]) => { setBook(b); setReviewList(revs); setLoading(false); });
  }, [id]);
  useEffect(() => {
    if (book) booksApi.similar(id).then((r) => setSimilarBooks(r.data.data || []));
  }, [id, book]);
  useEffect(() => {
    if (user) {
      favoritesApi.ids().then((r) => {
        const ids = r.data.data || [];
        setFavoriteIds(ids);
        setIsFavorite(ids.includes(id));
      });
    }
  }, [user, id]);

  const handleAddCart = () => { if (book) { add(book, 1); addToast('Added to cart'); } };
  const handleFavoriteToggle = () => {
    if (!user) return;
    if (isFavorite) favoritesApi.remove(id).then(() => setIsFavorite(false));
    else favoritesApi.add(id).then(() => setIsFavorite(true));
  };
  const handleSubmitReview = (vals) => {
    if (!user) return;
    setSubmitting(true);
    const payload = { book_id: id, rating: vals.rating, comment: vals.comment };
    const request = editingReviewId
      ? reviews.update(editingReviewId, { rating: vals.rating, comment: vals.comment })
      : reviews.create(payload);
    request
      .then(() => reviews.byBook(id))
      .then((r) => {
        setReviewList(r.data.data || []);
        setEditingReviewId(null);
        form.resetFields();
      })
      .catch((err) => {
        const msg = err.response?.data?.message || 'Failed to submit review';
        addToast(msg, 'error');
      })
      .finally(() => setSubmitting(false));
  };

  if (loading) return <div style={containerStyle}><Card><Skeleton active paragraph={{ rows: 6 }} /></Card></div>;
  if (!book) return <div style={{ ...containerStyle, textAlign: 'center', padding: 48 }}><Empty description="Book not found" /><Link to="/books"><Button>Back to books</Button></Link></div>;

  const hasSample = book.sample_text && book.sample_text.trim().length > 0;
  const avgRating = reviewList.length ? (reviewList.reduce((s, r) => s + r.rating, 0) / reviewList.length).toFixed(1) : null;

  return (
    <div style={containerStyle}>
      <Row gutter={32} wrap={false} style={{ marginBottom: 48 }}>
        <Col flex="0 0 280px">
          <div style={{ aspectRatio: '2/3', background: '#f5f5f5', borderRadius: 8, overflow: 'hidden', marginBottom: 16 }}>
            {book.cover_image ? <img src={book.cover_image} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>No cover</div>}
          </div>
          {user && <Button icon={<HeartOutlined style={{ color: isFavorite ? '#c24' : undefined }} />} block onClick={handleFavoriteToggle} style={{ marginBottom: 8 }}>{isFavorite ? 'In Favorites' : 'Add to Favorites'}</Button>}
        </Col>
        <Col flex="1">
          <Text type="secondary" strong>{book.category_id?.name || 'Book'}</Text>
          <Title level={2} style={{ marginTop: 8 }}>{book.title}</Title>
          <Paragraph type="secondary">
            By {book.authors?.length ? book.authors.map((a, i) => {
              const author = a && (a._id ? a : null);
              const name = typeof a === 'object' && a?.name ? a.name : (a?.name || 'Unknown');
              const key = author?._id || i;
              return (
                <span key={key}>
                  {i > 0 && ', '}
                  {author?._id ? <Link to={`/books?author=${author._id}`}>{name}</Link> : name}
                </span>
              );
            }) : 'Unknown'}
          </Paragraph>
          {avgRating && <Paragraph>Rating: {avgRating} ★ ({reviewList.length} reviews)</Paragraph>}
          <Paragraph strong style={{ color: '#6B4F3A', fontSize: 24 }}>${Number(book.price).toFixed(2)}</Paragraph>
          <Paragraph>
            <strong>Publisher:</strong>{' '}
            {book.publisher_id?._id ? (
              <Link to={`/books?publisher=${book.publisher_id._id}`}>{book.publisher_id.name || '—'}</Link>
            ) : (
              (book.publisher_id?.name || '—')
            )}
            {book.publication_year && <> · <strong>Year:</strong> {book.publication_year}</>}
            {book.pages && <> · <strong>Pages:</strong> {book.pages}</>}
          </Paragraph>
          {book.saler_id?.name && (
            <Paragraph>
              <strong>Sold by:</strong> {book.saler_id.name}
              {book.saler_id.email && <Text type="secondary"> ({book.saler_id.email})</Text>}
            </Paragraph>
          )}
          <Paragraph><strong>In stock:</strong> {book.stock_quantity > 0 ? book.stock_quantity : 'Out of stock'}</Paragraph>
          <Paragraph>{book.description || 'No description.'}</Paragraph>
          <Button type="primary" size="large" icon={<ShoppingCartOutlined />} onClick={handleAddCart} disabled={!(book.stock_quantity > 0)} style={{ marginTop: 16 }}>Add to Cart</Button>
          {hasSample && (
            <div style={{ marginTop: 40 }}>
              <Title level={4}>Read the first chapter</Title>
              <Paragraph type="secondary">Preview the opening before you buy.</Paragraph>
              <Button onClick={() => setShowSample(!showSample)} style={{ marginBottom: 16 }}>{showSample ? 'Hide' : 'Read first chapter'}</Button>
              {showSample && (
                <Card><Text style={{ whiteSpace: 'pre-wrap', display: 'block', maxHeight: 420, overflow: 'auto' }}>{book.sample_text}</Text><Paragraph type="secondary" style={{ marginTop: 16, marginBottom: 0 }}>Like what you read? Add to cart for the full book.</Paragraph></Card>
              )}
            </div>
          )}
        </Col>
      </Row>
      <Title level={4}>Reviews</Title>
      {user && (
        <Form form={form} onFinish={handleSubmitReview} style={{ marginBottom: 24 }}>
          <Form.Item name="rating" label="Your rating" initialValue={5}><Rate /></Form.Item>
          <Form.Item name="comment" label="Your review"><TextArea rows={3} placeholder="Share your thoughts..." /></Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {editingReviewId ? 'Update review' : 'Submit review'}
            </Button>
            {editingReviewId && (
              <Button
                style={{ marginLeft: 8 }}
                onClick={() => {
                  setEditingReviewId(null);
                  form.resetFields();
                }}
              >
                Cancel
              </Button>
            )}
          </Form.Item>
        </Form>
      )}
      <Card>
        {reviewList.length === 0 ? <Text type="secondary">No reviews yet.</Text> : reviewList.map((r) => {
          const isMine = user && (r.user_id?._id === user._id || r.user_id === user._id);
          return (
            <div key={r._id} style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <div>
                <Text strong>{r.user_id?.name || 'User'}</Text> — <Rate disabled value={r.rating} count={5} style={{ fontSize: 14 }} />
                {r.comment && <Paragraph style={{ marginTop: 4, marginBottom: 0 }}>{r.comment}</Paragraph>}
                <Text type="secondary" style={{ fontSize: 12 }}>{new Date(r.created_at).toLocaleDateString()}</Text>
              </div>
              {isMine && (
                <div style={{ whiteSpace: 'nowrap' }}>
                  <Button
                    type="link"
                    onClick={() => {
                      setEditingReviewId(r._id);
                      form.setFieldsValue({ rating: r.rating, comment: r.comment });
                    }}
                  >
                    Edit
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </Card>

      {similarBooks.length > 0 && (
        <div style={{ marginTop: 48 }}>
          <Title level={4}>Recommended for you</Title>
          <Paragraph type="secondary">Similar books you might like</Paragraph>
          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            {similarBooks.map((b) => (
              <Col xs={24} sm={12} md={8} lg={6} key={b._id}>
                <BookCard
                  book={b}
                  showFavorite={!!user}
                  isFavorite={favoriteIds.includes(b._id)}
                  onFavoriteToggle={(bookId) => {
                    const inFav = favoriteIds.includes(bookId);
                    if (inFav) favoritesApi.remove(bookId).then(() => setFavoriteIds((p) => p.filter((x) => x !== bookId)));
                    else favoritesApi.add(bookId).then(() => setFavoriteIds((p) => [...p, bookId]));
                  }}
                />
              </Col>
            ))}
          </Row>
        </div>
      )}
    </div>
  );
}
