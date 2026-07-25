import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Row, Col, Input, Select, Checkbox, Button, Typography, Card, Skeleton, Empty } from 'antd';
import { UserOutlined, BankOutlined } from '@ant-design/icons';
import { books, categories, favorites as favoritesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import BookCard from '../components/customer/BookCard';

const { Title, Text, Paragraph } = Typography;
const containerStyle = { maxWidth: 1200, margin: '0 auto', padding: '0 16px' };

export default function BookList() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'title');
  const [featuredOnly, setFeaturedOnly] = useState(searchParams.get('featured') === 'true');
  const [authorFilter, setAuthorFilter] = useState(searchParams.get('author') || '');
  const [publisherFilter, setPublisherFilter] = useState(searchParams.get('publisher') || '');
  const [filterLabel, setFilterLabel] = useState(null);
  const [authorProfile, setAuthorProfile] = useState(null);
  const [publisherProfile, setPublisherProfile] = useState(null);
  const limit = 12;

  useEffect(() => { categories.list().then((r) => setCategoriesList(r.data.data || [])); }, []);
  useEffect(() => { if (user) favoritesApi.ids().then((r) => setFavoriteIds(r.data.data || [])); }, [user]);
  useEffect(() => {
    const a = searchParams.get('author') || '';
    const p = searchParams.get('publisher') || '';
    setAuthorFilter(a);
    setPublisherFilter(p);
  }, [searchParams]);
  useEffect(() => {
    setLoading(true);
    setError(null);
    setAuthorProfile(null);
    setPublisherProfile(null);
    const params = { page, limit, sort };
    if (search) params.search = search;
    if (category) params.category = category;
    if (featuredOnly) params.featured = 'true';
    if (authorFilter) params.author = authorFilter;
    if (publisherFilter) params.publisher = publisherFilter;
    books.list(params)
      .then((r) => {
        setData(r.data.data || []);
        setTotal(r.data.total || 0);
        if (r.data.author_name) {
          setFilterLabel({ type: 'author', name: r.data.author_name });
          setAuthorProfile(r.data.author_profile || null);
          setPublisherProfile(null);
        } else if (r.data.publisher_name) {
          setFilterLabel({ type: 'publisher', name: r.data.publisher_name });
          setPublisherProfile(r.data.publisher_profile || null);
          setAuthorProfile(null);
        } else {
          setFilterLabel(null);
          setAuthorProfile(null);
          setPublisherProfile(null);
        }
      })
      .catch(() => setError('Could not load books. Please try again.'))
      .finally(() => setLoading(false));
  }, [page, search, category, sort, featuredOnly, authorFilter, publisherFilter]);

  const totalPages = Math.ceil(total / limit) || 1;

  const handleFavoriteToggle = (bookId) => {
    const isFav = favoriteIds.includes(bookId);
    if (isFav) favoritesApi.remove(bookId).then(() => setFavoriteIds((p) => p.filter((id) => id !== bookId)));
    else favoritesApi.add(bookId).then(() => setFavoriteIds((p) => [...p, bookId]));
  };

  const clearFilters = () => { setSearch(''); setCategory(''); setFeaturedOnly(false); setAuthorFilter(''); setPublisherFilter(''); setPage(1); setSearchParams({}); };

  const profile = authorProfile || publisherProfile;
  const isAuthor = !!authorProfile;

  return (
    <div style={containerStyle}>
      {/* Author or Publisher profile section when filtered */}
      {profile && (
        <Card
          style={{ marginBottom: 32 }}
          styles={{ body: { padding: '24px 32px' } }}
        >
          <div style={{ display: 'flex', alignItems: 'stretch', gap: 32, flexWrap: 'wrap' }}>
            <div style={{ width: 220, minHeight: 200, borderRadius: 16, background: 'var(--ant-color-primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0, alignSelf: 'stretch' }}>
              {profile.image ? (
                <img
                  src={profile.image}
                  alt={profile.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              ) : (
                isAuthor
                  ? <UserOutlined style={{ fontSize: 64, color: 'var(--ant-color-primary)' }} />
                  : <BankOutlined style={{ fontSize: 64, color: 'var(--ant-color-primary)' }} />
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Title level={3} style={{ marginTop: 0, marginBottom: 8 }}>{profile.name}</Title>
              {(profile.biography || profile.description) && (
                <Paragraph type="secondary" style={{ marginBottom: 12 }}>
                  {isAuthor ? profile.biography : profile.description}
                </Paragraph>
              )}
              {profile.nationality && isAuthor && (
                <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>Nationality: {profile.nationality}</Text>
              )}
              {profile.founded_year && !isAuthor && (
                <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>Founded: {profile.founded_year}</Text>
              )}
              {profile.history && (
                <>
                  <Text strong>History</Text>
                  <Paragraph type="secondary" style={{ marginTop: 4, marginBottom: 12 }}>{profile.history}</Paragraph>
                </>
              )}
              {profile.achievements && (
                <>
                  <Text strong>Achievements</Text>
                  <Paragraph type="secondary" style={{ marginTop: 4, marginBottom: 0 }}>{profile.achievements}</Paragraph>
                </>
              )}
              {profile.website && !isAuthor && (
                <Paragraph style={{ marginTop: 12, marginBottom: 0 }}>
                  <a href={profile.website} target="_blank" rel="noopener noreferrer">Visit website</a>
                </Paragraph>
              )}
            </div>
          </div>
        </Card>
      )}

      <Title level={2}>
        {filterLabel?.type === 'author' && `Books by ${filterLabel.name}`}
        {filterLabel?.type === 'publisher' && `Books from ${filterLabel.name}`}
        {!filterLabel && 'Browse Books'}
      </Title>
      <Text type="secondary">
        {filterLabel ? (filterLabel.type === 'author' ? `All books by this author` : `All books from this publisher`) : 'Discover our full collection'}
      </Text>
      {filterLabel && <Button type="link" onClick={clearFilters} style={{ marginLeft: 8 }}>Clear filter</Button>}
      <div style={{ marginTop: 24, marginBottom: 24, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <Input.Search placeholder="Search by title..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} style={{ width: 240 }} allowClear />
        <Select placeholder="Category" value={category || undefined} onChange={(v) => { setCategory(v || ''); setPage(1); }} style={{ width: 160 }} options={[{ value: '', label: 'All categories' }, ...categoriesList.map((c) => ({ value: c._id, label: c.name }))]} />
        <Select value={sort} onChange={(v) => { setSort(v); setPage(1); }} style={{ width: 180 }} options={[{ value: 'title', label: 'Title A–Z' }, { value: 'price_asc', label: 'Price: Low to High' }, { value: 'price_desc', label: 'Price: High to Low' }, { value: 'newest', label: 'Newest' }]} />
        <Checkbox checked={featuredOnly} onChange={(e) => { setFeaturedOnly(e.target.checked); setPage(1); }}>Featured only</Checkbox>
      </div>
      {loading ? (
        <Row gutter={[24, 24]}><Col span={24}><Card><Skeleton active paragraph={{ rows: 4 }} /></Card></Col></Row>
      ) : error ? (
        <Empty description={error}><Button onClick={() => window.location.reload()}>Try again</Button></Empty>
      ) : data.length === 0 ? (
        <Empty description="No books found. Try different filters."><Button onClick={clearFilters}>Clear filters</Button></Empty>
      ) : (
        <>
          <Row gutter={[24, 24]}>
            {data.map((b) => (
              <Col xs={24} sm={12} md={8} lg={6} key={b._id}>
                <BookCard book={b} showFavorite={!!user} isFavorite={favoriteIds.includes(b._id)} onFavoriteToggle={handleFavoriteToggle} />
              </Col>
            ))}
          </Row>
          {totalPages > 1 && (
            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center', gap: 8 }}>
              <Button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
              <span style={{ alignSelf: 'center' }}>{page} of {totalPages}</span>
              <Button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
