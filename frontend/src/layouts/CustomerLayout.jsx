import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Layout, Input, Button, Badge, Dropdown, Space } from 'antd';
import { ShoppingCartOutlined, UserOutlined, HeartOutlined, LoginOutlined, DownOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const { Header, Content, Footer } = Layout;

export default function CustomerLayout() {
  const { user, logout, isAdmin, isSalerOrAdmin } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const onSearch = (value) => {
    if (value?.trim()) navigate(`/books?search=${encodeURIComponent(value.trim())}`);
  };

  const userMenuItems = user
    ? [
        { key: 'profile', label: <Link to="/profile">Profile</Link> },
        { type: 'divider' },
        { key: 'logout', label: 'Logout', onClick: () => { logout(); navigate('/'); } },
      ]
    : [];

  return (
    <Layout style={{ minHeight: '100vh', background: '#FAF0E6' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          background: '#1F2933',
          position: 'sticky',
          top: 0,
          zIndex: 1000,
        }}
      >
        <Link to="/" style={{ color: '#C89B3C', fontSize: '1.25rem', fontWeight: 700 }}>The Old Library</Link>
        <Space size="large" style={{ alignItems: 'center' }}>
          <Input.Search
            placeholder="Search books..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onSearch={onSearch}
            style={{ width: 260 }}
            allowClear
          />
          <Link to="/books" style={{ color: 'rgba(250,240,230,0.95)' }}>Browse books</Link>
          {user && (
            <>
              {user.role === 'customer' && (
                <>
                  <Link to="/favorites" style={{ color: 'rgba(250,240,230,0.95)' }}><HeartOutlined /> Favorites</Link>
                  <Link to="/orders" style={{ color: 'rgba(250,240,230,0.95)' }}>My Orders</Link>
                </>
              )}
              {isSalerOrAdmin && <Link to="/saler" style={{ color: 'rgba(250,240,230,0.95)' }}>Saler Dashboard</Link>}
              {user.role !== 'customer' && <Link to="/orders" style={{ color: 'rgba(250,240,230,0.95)' }}>Orders</Link>}
              {isAdmin && <Link to="/admin" style={{ color: 'rgba(250,240,230,0.95)' }}>Admin</Link>}
            </>
          )}
          <Link to="/cart" style={{ color: 'rgba(250,240,230,0.95)' }}>
            <Badge count={totalItems} size="small">
              <ShoppingCartOutlined style={{ fontSize: 18 }} />
            </Badge>
            <span style={{ marginLeft: 4 }}>Cart</span>
          </Link>
          {user ? (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space style={{ color: 'rgba(250,240,230,0.95)', cursor: 'pointer' }}>
                <UserOutlined /> {user.name} <small style={{ opacity: 0.75 }}>({user.role})</small> <DownOutlined />
              </Space>
            </Dropdown>
          ) : (
            <>
              <Link to="/login" style={{ color: 'rgba(250,240,230,0.95)' }}><LoginOutlined /> Login</Link>
              <Link to="/register"><Button type="primary" size="small" style={{ background: '#C89B3C', borderColor: '#C89B3C' }}>Register</Button></Link>
            </>
          )}
        </Space>
      </Header>
      <Content style={{ padding: '24px 0', flex: 1 }}>
        <Outlet />
      </Content>
      <Footer style={{ textAlign: 'center', background: '#1F2933', color: 'rgba(250,240,230,0.85)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-around', gap: 24, marginBottom: 24 }}>
            <div><strong style={{ color: '#C89B3C' }}>The Old Library</strong><br />A modern cultural bookstore.</div>
            <div>Explore: <Link to="/books" style={{ color: 'inherit' }}>Books</Link> · <Link to="/books?featured=true" style={{ color: 'inherit' }}>Featured</Link></div>
            <div>Account: <Link to="/login" style={{ color: 'inherit' }}>Login</Link> · <Link to="/register" style={{ color: 'inherit' }}>Register</Link></div>
            <div>Contact: contact@oldlibrary.com</div>
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 16 }}>© {new Date().getFullYear()} The Old Library</div>
        </div>
      </Footer>
    </Layout>
  );
}
