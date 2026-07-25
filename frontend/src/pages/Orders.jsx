import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, Typography, Tag, Skeleton } from 'antd';
import { orders } from '../api';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;
const containerStyle = { maxWidth: 800, margin: '0 auto', padding: '0 16px' };

const statusColors = { pending: 'warning', confirmed: 'processing', shipping: 'blue', completed: 'success', cancelled: 'default' };

export default function Orders() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { orders.list().then((r) => { setList(r.data.data || []); setLoading(false); }); }, []);

  if (loading) return <div style={containerStyle}><Card><Skeleton active /></Card></div>;

  const isAdmin = user?.role === 'admin';
  const isSaler = user?.role === 'saler';
  const pageTitle = isAdmin ? 'All orders' : isSaler ? 'Orders & sales' : 'My orders';
  const pageSubtitle = isAdmin
    ? 'Every order in the store'
    : isSaler
      ? 'Your purchases and orders you sold'
      : 'Your order history';

  return (
    <div style={containerStyle}>
      <Title level={2}>{pageTitle}</Title>
      <Text type="secondary">{pageSubtitle}</Text>
      {list.length === 0 ? (
        <Card style={{ marginTop: 24 }}><div style={{ textAlign: 'center', padding: 24 }}><Text type="secondary">No orders yet.</Text><br /><Link to="/books"><span style={{ marginTop: 12, display: 'inline-block' }}>Browse Books</span></Link></div></Card>
      ) : (
        <div style={{ marginTop: 24 }}>
          {list.map((o) => (
            <Card size="small" key={o._id} style={{ marginBottom: 12 }}>
              <Link to={`/orders/${o._id}`}><Typography.Text strong>Order #{o._id?.slice(-6)} — {new Date(o.order_date).toLocaleDateString()}</Typography.Text></Link>
              <div style={{ marginTop: 8 }}><Tag color={statusColors[o.status]}>{o.status}</Tag> <Text strong>${Number(o.total_amount).toFixed(2)}</Text></div>
              {(isAdmin || isSaler) && o.user_id?.name && (
                <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>Customer: {o.user_id.name}</Text>
              )}
              {o.saler_id?.name && <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>Saler: {o.saler_id.name}</Text>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
