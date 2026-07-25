import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Card, Form, Input, Button, Typography } from 'antd';
import { auth } from '../api';
import { useToast } from '../context/ToastContext';

const { Title, Text } = Typography;
const containerStyle = { maxWidth: 400, margin: '48px auto', padding: '0 16px' };

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const token = searchParams.get('token');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const onFinish = (vals) => {
    if (!token) {
      addToast('Missing reset link. Request a new one from Forgot password.', 'error');
      return;
    }
    setLoading(true);
    auth.resetPassword(token, vals.password)
      .then(() => {
        setDone(true);
        addToast('Password updated. You can sign in now.');
        setTimeout(() => navigate('/login'), 2000);
      })
      .catch((err) => addToast(err.response?.data?.message || 'Reset failed', 'error'))
      .finally(() => setLoading(false));
  };

  if (!token) {
    return (
      <div style={containerStyle}>
        <Card>
          <Title level={2}>Invalid link</Title>
          <Text type="secondary">This reset link is missing or invalid. Request a new one.</Text>
          <div style={{ marginTop: 24 }}><Link to="/forgot-password"><Button>Forgot password</Button></Link></div>
          <div style={{ marginTop: 12 }}><Link to="/login">Back to login</Link></div>
        </Card>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <Card>
        <Title level={2}>Set new password</Title>
        <Text type="secondary">Enter your new password below.</Text>
        {!done ? (
          <Form layout="vertical" onFinish={onFinish} style={{ marginTop: 24 }}>
            <Form.Item name="password" label="New password" rules={[{ required: true, min: 6, message: 'At least 6 characters' }]}>
              <Input.Password placeholder="New password" />
            </Form.Item>
            <Form.Item name="confirm" label="Confirm password" dependencies={['password']} rules={[{ required: true }, ({ getFieldValue }) => ({ validator(_, value) { if (!value || getFieldValue('password') === value) return Promise.resolve(); return Promise.reject(new Error('Passwords must match')); } })]}>
              <Input.Password placeholder="Confirm new password" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" loading={loading}>Reset password</Button>
            </Form.Item>
          </Form>
        ) : (
          <div style={{ marginTop: 24 }}>
            <Text>Password updated. Redirecting to login...</Text>
            <div style={{ marginTop: 16 }}><Link to="/login"><Button type="primary">Go to login</Button></Link></div>
          </div>
        )}
        <div style={{ marginTop: 24 }}><Link to="/login">Back to login</Link></div>
      </Card>
    </div>
  );
}
