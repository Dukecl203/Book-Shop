import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Form, Input, Button, Typography, Tabs, Rate, Empty } from 'antd';
import { users, reviews } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const { Title, Text } = Typography;
const containerStyle = { maxWidth: 480, margin: '48px auto', padding: '0 16px' };

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [changingPassword, setChangingPassword] = useState(false);
  const [myReviews, setMyReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => { if (user) form.setFieldsValue({ email: user.email, name: user.name || '', phone: user.phone || '', address: user.address || '' }); }, [user, form]);

  useEffect(() => {
    reviews.mine()
      .then((r) => setMyReviews(r.data.data || []))
      .catch(() => setMyReviews([]))
      .finally(() => setLoadingReviews(false));
  }, []);

  const onFinish = (vals) => {
    users.updateProfile({ name: vals.name, phone: vals.phone, address: vals.address })
      .then(() => { addToast('Profile updated'); refreshUser(); })
      .catch(() => addToast('Update failed', 'error'));
  };

  const onPasswordFinish = (vals) => {
    if (vals.newPassword !== vals.confirmPassword) {
      addToast('New passwords do not match', 'error');
      return;
    }
    setChangingPassword(true);
    users.changePassword(vals.currentPassword, vals.newPassword)
      .then(() => { addToast('Password changed'); passwordForm.resetFields(); })
      .catch((err) => addToast(err.response?.data?.message || 'Failed to change password', 'error'))
      .finally(() => setChangingPassword(false));
  };

  const accountTab = (
    <>
      <Card style={{ marginBottom: 24 }}>
        <Title level={2}>Profile</Title>
        <Text type="secondary">Your account details</Text>
        <Form form={form} layout="vertical" onFinish={onFinish} style={{ marginTop: 24 }}>
          <Form.Item name="email" label="Email"><Input disabled /></Form.Item>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="phone" label="Phone"><Input /></Form.Item>
          <Form.Item name="address" label="Address"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item><Button type="primary" htmlType="submit" block size="large">Save changes</Button></Form.Item>
        </Form>
      </Card>
      <Card>
        <Title level={4}>Change password</Title>
        <Text type="secondary">Update your password. Use at least 6 characters.</Text>
        <Form form={passwordForm} layout="vertical" onFinish={onPasswordFinish} style={{ marginTop: 24 }}>
          <Form.Item name="currentPassword" label="Current password" rules={[{ required: true, message: 'Enter your current password' }]}>
            <Input.Password placeholder="Current password" autoComplete="current-password" />
          </Form.Item>
          <Form.Item name="newPassword" label="New password" rules={[{ required: true, message: 'Enter new password' }, { min: 6, message: 'At least 6 characters' }]}>
            <Input.Password placeholder="New password" autoComplete="new-password" />
          </Form.Item>
          <Form.Item name="confirmPassword" label="Confirm new password" rules={[{ required: true, message: 'Confirm new password' }, ({ getFieldValue }) => ({ validator(_, value) { if (!value || getFieldValue('newPassword') === value) return Promise.resolve(); return Promise.reject(new Error('Passwords do not match')); } })]}>
            <Input.Password placeholder="Confirm new password" autoComplete="new-password" />
          </Form.Item>
          <Form.Item><Button type="primary" htmlType="submit" block loading={changingPassword}>Change password</Button></Form.Item>
        </Form>
      </Card>
    </>
  );

  const reviewsTab = (
    <Card>
      <Title level={4}>My Reviews</Title>
      <Text type="secondary">Books you have reviewed</Text>
      {loadingReviews ? (
        <div style={{ marginTop: 24 }}><Empty description="Loading reviews..." /></div>
      ) : myReviews.length === 0 ? (
        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <Empty description="You have not reviewed any books yet." />
        </div>
      ) : (
        <div style={{ marginTop: 24 }}>
          {myReviews.map((r) => (
            <div key={r._id} style={{ display: 'flex', gap: 16, padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
              {r.book_id?.cover_image && (
                <div style={{ width: 60, height: 90, flexShrink: 0, borderRadius: 4, overflow: 'hidden', background: '#f5f5f5' }}>
                  <img src={r.book_id.cover_image} alt={r.book_id.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <div style={{ flex: 1 }}>
                <Link to={`/books/${r.book_id?._id || r.book_id}`}>
                  <Text strong>{r.book_id?.title || 'Book'}</Text>
                </Link>
                <div style={{ marginTop: 4 }}>
                  <Rate disabled value={r.rating} style={{ fontSize: 14 }} />
                </div>
                {r.comment && <p style={{ marginTop: 4, marginBottom: 4 }}>{r.comment}</p>}
                <Text type="secondary" style={{ fontSize: 12 }}>{new Date(r.created_at).toLocaleDateString()}</Text>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );

  return (
    <div style={containerStyle}>
      <Tabs
        defaultActiveKey="account"
        items={[
          { key: 'account', label: 'Account', children: accountTab },
          { key: 'reviews', label: 'My Reviews', children: reviewsTab },
        ]}
      />
    </div>
  );
}
