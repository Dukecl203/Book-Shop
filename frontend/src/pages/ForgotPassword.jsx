import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Form, Input, Button, Typography } from 'antd';
import { auth } from '../api';
import { useToast } from '../context/ToastContext';

const { Title, Text } = Typography;
const containerStyle = { maxWidth: 400, margin: '48px auto', padding: '0 16px' };

export default function ForgotPassword() {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetLink, setResetLink] = useState(null);

  const onFinish = (vals) => {
    setLoading(true);
    setSent(false);
    setResetLink(null);
    auth.forgotPassword(vals.email)
      .then((res) => {
        setSent(true);
        if (res.data?.resetLink) setResetLink(res.data.resetLink);
        addToast(res.data?.message || 'Check your email for a reset link.');
      })
      .catch((err) => addToast(err.response?.data?.message || 'Request failed', 'error'))
      .finally(() => setLoading(false));
  };

  return (
    <div style={containerStyle}>
      <Card>
        <Title level={2}>Forgot password</Title>
        <Text type="secondary">Enter your email and we&apos;ll send you a link to reset your password.</Text>
        {!sent ? (
          <Form layout="vertical" onFinish={onFinish} style={{ marginTop: 24 }}>
            <Form.Item name="email" label="Email" rules={[{ required: true }, { type: 'email' }]}>
              <Input placeholder="Your email" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" loading={loading}>Send reset link</Button>
            </Form.Item>
          </Form>
        ) : (
          <div style={{ marginTop: 24 }}>
            <Text>If an account exists for that email, a reset link was generated.</Text>
            {resetLink && (
              <div style={{ marginTop: 16, padding: 12, background: '#f6ffed', borderRadius: 8, wordBreak: 'break-all' }}>
                <Text type="secondary" style={{ fontSize: 12 }}>Copy this link to reset your password (valid 1 hour):</Text>
                <br />
                <a href={resetLink} rel="noopener noreferrer">{resetLink}</a>
              </div>
            )}
          </div>
        )}
        <div style={{ marginTop: 24 }}>
          <Link to="/login">Back to login</Link>
        </div>
      </Card>
    </div>
  );
}
