import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Card, Form, Input, Button, Typography } from 'antd';
import { auth } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const { Title, Text } = Typography;
const containerStyle = { maxWidth: 400, margin: '48px auto', padding: '0 16px' };

export default function Login() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const from = location.state?.from || '/';

  const onFinish = (vals) => {
    setLoading(true);
    auth.login(vals.email, vals.password)
      .then((res) => {
        if (!res.data?.token || !res.data?.user) {
          addToast('Invalid response from server', 'error');
          return;
        }
        login(res.data.token, res.data.user);
        addToast(`Welcome back, ${res.data.user.name}`);
        if (res.data.user.role === 'admin') navigate('/admin');
        else if (from.startsWith('/admin')) navigate('/');
        else navigate(from, { replace: true });
      })
      .catch((err) => {
        const msg = err.response?.data?.message || 'Login failed';
        addToast(msg, 'error');
      })
      .finally(() => setLoading(false));
  };

  return (
    <div style={containerStyle}>
      <Card>
        <Title level={2}>Login</Title>
        <Text type="secondary">Sign in to your account</Text>
        <Form layout="vertical" onFinish={onFinish} style={{ marginTop: 24 }}>
          <Form.Item name="email" label="Email" rules={[{ required: true }, { type: 'email' }]}><Input placeholder="e.g. admin@bookshop.com" /></Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true }]}>
            <Input.Password placeholder="e.g. admin123" />
          </Form.Item>
          <div style={{ marginBottom: 16, textAlign: 'right' }}>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>
          <Form.Item><Button type="primary" htmlType="submit" block size="large" loading={loading}>Sign In</Button></Form.Item>
        </Form>
        <Text type="secondary">Don&apos;t have an account? <Link to="/register">Register</Link></Text>
      </Card>
    </div>
  );
}
