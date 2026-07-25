import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Table, Typography, Button, Tag, Skeleton } from 'antd';
import { orders } from '../api';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;
const containerStyle = { maxWidth: 800, margin: '0 auto', padding: '0 16px' };
const statusColors = { pending: 'warning', confirmed: 'processing', shipping: 'blue', completed: 'success', cancelled: 'default' };

export default function OrderDetail() {
  const { user } = useAuth();
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    orders.get(id).then((r) => setOrder(r.data.data)).catch(() => setError('Could not load order.')).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={containerStyle}><Card><Skeleton active /></Card></div>;
  if (error || !order) return <div style={{ ...containerStyle, textAlign: 'center', padding: 48 }}><Text type="danger">{error || 'Order not found.'}</Text><br /><Link to="/orders"><Button style={{ marginTop: 16 }}>Back to Orders</Button></Link></div>;

  const columns = [
    { title: 'Book', dataIndex: ['book_id', 'title'], key: 'title', render: (t, r) => r.book_id?.title || r.book_id },
    {
      title: 'Sold by',
      key: 'saler',
      width: 140,
      render: (_, r) => r.saler_id?.name || '—',
    },
    { title: 'Qty', dataIndex: 'quantity', key: 'qty', width: 80 },
    { title: 'Price', dataIndex: 'price', key: 'price', render: (p) => `$${Number(p).toFixed(2)}` },
    { title: 'Subtotal', key: 'sub', render: (_, r) => `$${(r.quantity * r.price).toFixed(2)}` },
  ];

  return (
    <div style={containerStyle}>
      <Link to="/orders"><Button style={{ marginBottom: 16 }}>← Back to Orders</Button></Link>
      <Title level={2}>Order #{order._id?.slice(-6)}</Title>
      <Text type="secondary">{new Date(order.order_date).toLocaleString()}</Text>
      <Card style={{ marginTop: 24 }}>
        <p><strong>Status:</strong> <Tag color={statusColors[order.status]}>{order.status}</Tag></p>
        <p><strong>Shipping:</strong> {order.shipping_address}</p>
        {(user?.role === 'admin' || user?.role === 'saler') && order.user_id?.name && (
          <p><strong>Customer:</strong> {order.user_id.name}{order.user_id.email ? ` (${order.user_id.email})` : ''}</p>
        )}
        {order.saler_id?.name && (
          <p><strong>Order saler:</strong> {order.saler_id.name} {order.saler_id.email ? `(${order.saler_id.email})` : ''}</p>
        )}
        {order.payment_id && <p><strong>Payment:</strong> {order.payment_id.payment_method} — {order.payment_id.payment_status}</p>}
      </Card>
      <Title level={4} style={{ marginTop: 24 }}>Items</Title>
      <Table columns={columns} dataSource={order.items || []} rowKey="_id" pagination={false} />
      <div style={{ marginTop: 24 }}><Text strong style={{ fontSize: 18 }}>Total: ${Number(order.total_amount).toFixed(2)}</Text></div>
    </div>
  );
}
