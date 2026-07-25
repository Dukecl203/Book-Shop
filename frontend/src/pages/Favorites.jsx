import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Typography, Empty, Card, Skeleton, Button } from 'antd';
import { favorites as favoritesApi } from '../api';
import BookCard from '../components/customer/BookCard';
import { useToast } from '../context/ToastContext';

const { Title, Text } = Typography;
const containerStyle = { maxWidth: 1200, margin: '0 auto', padding: '0 16px' };

export default function Favorites() {
  const { addToast } = useToast();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => favoritesApi.list().then((r) => { setList(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleRemove = (bookId) => { favoritesApi.remove(bookId).then(() => { addToast('Removed from favorites'); load(); }); };

  return (
    <div style={containerStyle}>
      <Title level={2}>My Favorites</Title>
      <Text type="secondary">Books you&apos;ve saved</Text>
      {loading ? (
        <Row gutter={[24, 24]} style={{ marginTop: 24 }}><Col span={24}><Card><Skeleton active paragraph={{ rows: 3 }} /></Card></Col></Row>
      ) : list.length === 0 ? (
        <Empty style={{ marginTop: 48 }} description="You haven't added any favorites yet."><Link to="/books"><Button type="primary">Explore Books</Button></Link></Empty>
      ) : (
        <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
          {list.map((b) => (
            <Col xs={24} sm={12} md={8} lg={6} key={b._id}>
              <BookCard book={b} showFavorite isFavorite onFavoriteToggle={() => handleRemove(b._id)} />
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
