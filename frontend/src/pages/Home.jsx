import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Button, Typography, Card, Skeleton } from 'antd';
import { books, categories, favorites as favoritesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import BookCard from '../components/customer/BookCard';

const { Title, Text, Paragraph } = Typography;

const sectionStyle = { padding: '48px 0' };
const containerStyle = { maxWidth: 1200, margin: '0 auto', padding: '0 16px' };

export default function Home() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      books.featured().then((r) => r.data.data || []),
      books.bestsellers().then((r) => r.data.data || []),
      books.list({ limit: 8, sort: 'newest' }).then((r) => r.data.data || []),
      categories.list().then((r) => r.data.data || []),
    ]).then(([feat, best, newB, cat]) => {
      setFeatured(feat);
      setBestsellers(best);
      setNewArrivals(newB);
      setCategoriesList(cat);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (user) favoritesApi.ids().then((r) => setFavoriteIds(r.data.data || []));
  }, [user]);

  const handleFavoriteToggle = (bookId) => {
    const isFav = favoriteIds.includes(bookId);
    if (isFav) favoritesApi.remove(bookId).then(() => setFavoriteIds((p) => p.filter((id) => id !== bookId)));
    else favoritesApi.add(bookId).then(() => setFavoriteIds((p) => [...p, bookId]));
  };

  const featuredBook = (bestsellers.find((b) => b.featured) || bestsellers[0] || featured[0]);
  const bestSellers = bestsellers.slice(0, 4);
  const editorPicks = featured.slice(0, 4);

  return (
    <>
      {/* Hero */}
      <section style={{ background: 'linear-gradient(135deg, #1F2933 0%, #2d3a47 100%)', color: '#fff', textAlign: 'center', padding: '64px 24px', position: 'relative' }}>
        <Text style={{ color: '#C89B3C', letterSpacing: 4, fontSize: 12 }}>THE OLD LIBRARY</Text>
        <Title level={1} style={{ color: '#fff', marginTop: 8, marginBottom: 16, fontWeight: 700 }}>Discover Stories That Matter</Title>
        <Paragraph style={{ color: 'rgba(250,240,230,0.9)', maxWidth: 520, margin: '0 auto 24px', fontSize: 16 }}>A cultural bookstore for curious readers. Explore carefully selected titles across literature, arts, and ideas.</Paragraph>
        <Link to="/books"><Button type="primary" size="large" style={{ background: '#C89B3C', borderColor: '#C89B3C' }}>Explore the Collection</Button></Link>
      </section>

      {/* Featured Book */}
      {featuredBook && (
        <section style={sectionStyle}>
          <div style={containerStyle}>
            <Text type="secondary">Spotlight</Text>
            <Title level={2} style={{ marginTop: 4, marginBottom: 24 }}>Featured Book</Title>
            <Card style={{ overflow: 'hidden' }}>
              <Row gutter={24} wrap={false}>
                <Col flex="0 0 280px">
                  <div style={{ aspectRatio: '2/3', background: '#f5f5f5', borderRadius: 8, overflow: 'hidden' }}>
                    {featuredBook.cover_image ? <img src={featuredBook.cover_image} alt={featuredBook.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>No cover</div>}
                  </div>
                </Col>
                <Col flex="1">
                  <Text type="secondary">This month&apos;s pick</Text>
                  <Title level={3} style={{ marginTop: 8 }}>{featuredBook.title}</Title>
                  <Paragraph type="secondary">{featuredBook.authors?.length ? featuredBook.authors.map((a) => a?.name).filter(Boolean).join(', ') : 'Unknown'}</Paragraph>
                  <Paragraph>{featuredBook.description || 'A remarkable read.'}</Paragraph>
                  <Paragraph strong style={{ color: '#6B4F3A', fontSize: 18 }}>${Number(featuredBook.price).toFixed(2)}</Paragraph>
                  <div style={{ marginTop: 16 }}>
                    <Link to={`/books/${featuredBook._id}`}><Button type="primary" style={{ marginRight: 8 }}>View details</Button></Link>
                    <Link to="/books"><Button>Browse all</Button></Link>
                  </div>
                </Col>
              </Row>
            </Card>
          </div>
        </section>
      )}

      {/* Best Sellers */}
      <section style={{ ...sectionStyle, background: '#F5EDE4' }}>
        <div style={containerStyle}>
          <Text type="secondary">Bestsellers</Text>
          <Title level={2} style={{ marginTop: 4, marginBottom: 24 }}>Best Sellers</Title>
          <Row gutter={[24, 24]}>
            {loading ? [1, 2, 3, 4].map((i) => <Col xs={24} sm={12} md={6} key={i}><Card><Skeleton active avatar paragraph={{ rows: 3 }} /></Card></Col>) : bestSellers.map((b) => (
              <Col xs={24} sm={12} md={6} key={b._id}>
                <BookCard book={b} showFavorite={!!user} isFavorite={favoriteIds.includes(b._id)} onFavoriteToggle={handleFavoriteToggle} />
              </Col>
            ))}
          </Row>
          {!loading && <div style={{ textAlign: 'center', marginTop: 24 }}><Link to="/books?sort=title"><Button>View all books</Button></Link></div>}
        </div>
      </section>

      {/* Editor Picks */}
      <section style={sectionStyle}>
        <div style={containerStyle}>
          <Text type="secondary">Curated</Text>
          <Title level={2} style={{ marginTop: 4, marginBottom: 24 }}>Editor&apos;s Picks</Title>
          <Row gutter={[24, 24]}>
            {loading ? [1, 2, 3, 4].map((i) => <Col xs={24} sm={12} md={6} key={i}><Card><Skeleton active avatar paragraph={{ rows: 3 }} /></Card></Col>) : editorPicks.map((b) => (
              <Col xs={24} sm={12} md={6} key={b._id}>
                <BookCard book={b} showFavorite={!!user} isFavorite={favoriteIds.includes(b._id)} onFavoriteToggle={handleFavoriteToggle} />
              </Col>
            ))}
          </Row>
          {!loading && <div style={{ textAlign: 'center', marginTop: 24 }}><Link to="/books?featured=true"><Button>See all picks</Button></Link></div>}
        </div>
      </section>

      {/* Categories */}
      <section style={{ ...sectionStyle, background: '#F5EDE4' }}>
        <div style={containerStyle}>
          <Text type="secondary">Browse by theme</Text>
          <Title level={2} style={{ marginTop: 4, marginBottom: 24 }}>Categories</Title>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            {categoriesList.slice(0, 8).map((c) => (
              <Link key={c._id} to={`/books?category=${c._id}`}><Button>{c.name}</Button></Link>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section style={sectionStyle}>
        <div style={containerStyle}>
          <Text type="secondary">Latest</Text>
          <Title level={2} style={{ marginTop: 4, marginBottom: 24 }}>New Arrivals</Title>
          <Row gutter={[24, 24]}>
            {loading ? [1, 2, 3, 4].map((i) => <Col xs={24} sm={12} md={6} key={i}><Card><Skeleton active avatar paragraph={{ rows: 3 }} /></Card></Col>) : newArrivals.slice(0, 4).map((b) => (
              <Col xs={24} sm={12} md={6} key={b._id}>
                <BookCard book={b} showFavorite={!!user} isFavorite={favoriteIds.includes(b._id)} onFavoriteToggle={handleFavoriteToggle} />
              </Col>
            ))}
          </Row>
          {!loading && <div style={{ textAlign: 'center', marginTop: 24 }}><Link to="/books?sort=newest"><Button>View all new arrivals</Button></Link></div>}
        </div>
      </section>
    </>
  );
}
