import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Row, Col, Card, Form, Input, Button, Typography, Select } from 'antd';
import { orders } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const { Title, Text } = Typography;
const { TextArea } = Input;
const containerStyle = { maxWidth: 1200, margin: '0 auto', padding: '0 16px' };

export default function Checkout() {
  const { user } = useAuth();
  const { items, totalAmount, clear, cartLineKey } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  if (items.length === 0) {
    return (
      <div style={{ ...containerStyle, textAlign: 'center', padding: 64 }}>
        <Title level={2}>Your cart is empty</Title>
        <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>Add books from the store to checkout.</Text>
        <Button type="primary" size="large" onClick={() => navigate('/books')}>Browse Books</Button>
      </div>
    );
  }

  const onFinish = (vals) => {
    setLoading(true);
    orders.create({
      items: items.map((i) => ({ book_id: i.book_id, quantity: i.quantity })),
      shipping_address: vals.shipping_address.trim(),
      payment_method: vals.payment_method,
    })
      .then(() => { clear(); addToast('Order placed successfully'); navigate('/orders'); })
      .catch((err) => addToast(err.response?.data?.message || 'Order failed', 'error'))
      .finally(() => setLoading(false));
  };

  return (
    <div style={containerStyle}>
      <Title level={2}>Checkout</Title>
      <Text type="secondary">Review your order and complete purchase</Text>
      <Row gutter={24} style={{ marginTop: 24 }}>
        <Col xs={24} lg={10}>
          <Card title="Order summary">
            {items.map((it) => (
              <div key={cartLineKey(it)} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ flex: 1, marginRight: 8, minWidth: 0 }}>
                  <Text ellipsis>{it.book?.title || 'Book'}</Text>
                  {it.book?.saler_id?.name && (
                    <div><Text type="secondary" style={{ fontSize: 12 }}>Sold by {it.book.saler_id.name}</Text></div>
                  )}
                </div>
                <Text type="secondary">×{it.quantity}</Text>
              </div>
            ))}
            <div style={{ marginTop: 16 }}><Text strong>Total: ${totalAmount.toFixed(2)}</Text></div>
          </Card>
        </Col>
        <Col xs={24} lg={14}>
          <Card>
            <Form form={form} layout="vertical" initialValues={{ shipping_address: user?.address || '', payment_method: 'cash' }} onFinish={onFinish}>
              <Form.Item name="shipping_address" label="Shipping Address" rules={[{ required: true, message: 'Please enter shipping address' }]}>
                <TextArea rows={3} placeholder="Street, city, postal code" />
              </Form.Item>
              <Form.Item name="payment_method" label="Payment Method">
                <Select options={[{ value: 'cash', label: 'Cash' }, { value: 'credit_card', label: 'Credit Card' }, { value: 'momo', label: 'MoMo' }, { value: 'bank_transfer', label: 'Bank Transfer' }]} />
              </Form.Item>
              <Form.Item><Text strong style={{ fontSize: 18 }}>Total: ${totalAmount.toFixed(2)}</Text></Form.Item>
              <Form.Item><Button type="primary" htmlType="submit" size="large" block loading={loading}>Place Order</Button></Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
