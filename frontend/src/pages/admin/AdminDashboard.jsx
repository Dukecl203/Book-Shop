import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Typography, Tag, Skeleton } from 'antd';
import { BookOutlined, FileTextOutlined, UserOutlined, WarningOutlined } from '@ant-design/icons';
import { admin } from '../../api';

const { Title, Text } = Typography;

const statCards = [
  { key: 'books', label: 'Total Books', link: '/admin/books', linkText: 'Manage', color: '#3B82F6', icon: <BookOutlined /> },
  { key: 'orders', label: 'Total Orders', link: '/admin/orders', linkText: 'View', color: '#10B981', icon: <FileTextOutlined /> },
  { key: 'users', label: 'Total Users', link: '/admin/users', linkText: 'View', color: '#3B82F6', icon: <UserOutlined /> },
  { key: 'lowStock', label: 'Low Stock (≤5)', link: '/admin/book-supplies', linkText: 'Restock', color: '#F59E0B', icon: <WarningOutlined /> },
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { admin.dashboard().then((r) => { setData(r.data.data); setLoading(false); }).catch(() => setLoading(false)); }, []);

  if (loading) return <><Skeleton /><Row gutter={[16, 16]} style={{ marginTop: 24 }}>{[1,2,3,4].map((i) => <Col xs={24} sm={12} lg={6} key={i}><Card><Skeleton active /></Card></Col>)}</Row></>;
  if (!data) return <Text type="secondary">Failed to load dashboard.</Text>;

  const values = {
    books: data.booksCount ?? 0,
    orders: data.ordersCount ?? 0,
    users: data.usersCount ?? 0,
    lowStock: data.lowStockCount ?? 0,
  };

  return (
    <>
      <Title level={4}>Dashboard</Title>
      <Text type="secondary">Overview of your bookstore.</Text>
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        {statCards.map((c) => (
          <Col xs={24} sm={12} lg={6} key={c.key}>
            <Card>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                  <Text type="secondary">{c.label}</Text>
                  <div style={{ fontSize: 28, fontWeight: 700, color: c.color, marginTop: 4 }}>{Number(values[c.key])}</div>
                  <Link to={c.link}><Text type="secondary" style={{ fontSize: 12 }}>{c.linkText} →</Text></Link>
                </div>
                <span style={{ fontSize: 32, color: c.color, opacity: 0.5 }}>{c.icon}</span>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Recent orders" extra={<Link to="/admin/orders">All</Link>}>
            {data.recentOrders?.length === 0 ? <Text type="secondary">No orders yet.</Text> : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {(data.recentOrders || []).map((o) => (
                  <li key={o._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                    <span>{o.user_id?.name} — ${Number(o.total_amount).toFixed(2)}</span>
                    <Tag>{o.status}</Tag>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Low stock" extra={<Link to="/admin/book-supplies">Record supply</Link>}>
            {data.lowStockBooks?.length === 0 ? <Text type="secondary">All stocked.</Text> : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {(data.lowStockBooks || []).map((b) => (
                  <li key={b._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                    <Text ellipsis style={{ flex: 1, marginRight: 8 }}>{b.title}</Text>
                    <Tag color="warning">{b.stock_quantity != null ? `${b.stock_quantity} left` : 'No stock'}</Tag>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </Col>
      </Row>
    </>
  );
}
