import { Outlet, useLocation, Link } from 'react-router-dom';
import { Layout, Menu, Typography, Button, Space } from 'antd';
import { DashboardOutlined, BookOutlined, AppstoreOutlined, UserOutlined, FileTextOutlined, TeamOutlined, ShopOutlined, InboxOutlined, DatabaseOutlined, LinkOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';

const { Header, Sider, Content } = Layout;
const titles = {
  '/admin': 'Dashboard',
  '/admin/books': 'Books',
  '/admin/categories': 'Categories',
  '/admin/authors': 'Authors',
  '/admin/orders': 'Orders',
  '/admin/users': 'Users',
  '/admin/publishers': 'Publishers',
  '/admin/suppliers': 'Suppliers',
  '/admin/book-supplies': 'Inventory',
};

const menuItems = [
  { key: '/admin', icon: <DashboardOutlined />, label: <Link to="/admin">Dashboard</Link> },
  { key: 'catalog', icon: <BookOutlined />, label: 'Catalog', children: [
    { key: '/admin/books', label: <Link to="/admin/books">Books</Link> },
    { key: '/admin/categories', label: <Link to="/admin/categories">Categories</Link> },
    { key: '/admin/authors', label: <Link to="/admin/authors">Authors</Link> },
    { key: '/admin/publishers', label: <Link to="/admin/publishers">Publishers</Link> },
  ]},
  { key: '/admin/orders', icon: <FileTextOutlined />, label: <Link to="/admin/orders">Orders</Link> },
  { key: '/admin/users', icon: <TeamOutlined />, label: <Link to="/admin/users">Users</Link> },
  { key: 'inventory', icon: <InboxOutlined />, label: 'Inventory', children: [
    { key: '/admin/suppliers', label: <Link to="/admin/suppliers">Suppliers</Link> },
    { key: '/admin/book-supplies', label: <Link to="/admin/book-supplies">Stock & Supply</Link> },
  ]},
  { type: 'divider' },
  { key: 'store', icon: <LinkOutlined />, label: <a href="/" target="_blank" rel="noopener noreferrer">View Store</a> },
];

export default function AdminLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const title = titles[location.pathname] || 'Admin';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={240} style={{ background: '#0F172A' }}>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', paddingLeft: 24, color: '#fff', fontWeight: 700, fontSize: 18 }}>Book Manager</div>
        <Menu theme="dark" selectedKeys={[location.pathname]} defaultOpenKeys={['catalog', 'inventory']} mode="inline" items={menuItems} style={{ background: 'transparent', borderRight: 0 }} />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <Typography.Title level={5} style={{ margin: 0 }}>{title}</Typography.Title>
          <Space>
            <Link to="/"><Button size="small">View Store</Button></Link>
            <span style={{ color: '#666' }}>{user?.name || 'Admin'}</span>
            <span style={{ background: '#3B82F6', color: '#fff', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>{user?.role || 'admin'}</span>
          </Space>
        </Header>
        <Content style={{ margin: 24, background: '#fff', padding: 24, borderRadius: 8, minHeight: 280 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
