import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Form, Input, Button, Typography } from 'antd';
import { auth } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const { Title, Text } = Typography;
const containerStyle = { maxWidth: 480, margin: '48px auto', padding: '0 16px' };

export default function Register() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = (vals) => {
    setLoading(true);
    auth.register(vals)
      .then((res) => {
        login(res.data.token, res.data.user);
        addToast('Account created. Welcome!');
        navigate('/');
      })
      .catch((err) => addToast(err.response?.data?.message || 'Registration failed', 'error'))
      .finally(() => setLoading(false));
  };

  return (
    <div style={containerStyle}>
      <Card>
        <Title level={2}>Register</Title>
        <Text type="secondary">Create your account</Text>
        <Form layout="vertical" onFinish={onFinish} style={{ marginTop: 24 }}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true }, { type: 'email' }]}><Input /></Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true }]}><Input.Password /></Form.Item>
          <Form.Item name="phone" label="Phone"><Input /></Form.Item>
          <Form.Item name="address" label="Address"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item><Button type="primary" htmlType="submit" block size="large" loading={loading}>Create Account</Button></Form.Item>
        </Form>
        <Text type="secondary">Already have an account? <Link to="/login">Login</Link></Text>
      </Card>
    </div>
  );
}
