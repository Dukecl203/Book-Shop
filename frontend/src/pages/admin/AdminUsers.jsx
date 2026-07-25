import { useState, useEffect } from 'react';
import { Table, Tag, Typography, Input, Select, Button, Modal, Form, message } from 'antd';
import { admin } from '../../api';

export default function AdminUsers() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState();
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  const loadUsers = () => {
    setLoading(true);
    admin.users.list().then((r) => { setList(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredList = list.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || [u.name, u.email, u.phone].some((v) => (v || '').toLowerCase().includes(q));
    const matchesRole = !roleFilter || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleCreateUser = async (values) => {
    try {
      await admin.users.create(values);
      message.success('User created successfully');
      setModalVisible(false);
      form.resetFields();
      loadUsers();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to create user');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await admin.users.updateRole(userId, newRole);
      message.success('Role updated successfully');
      loadUsers();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to update role');
    }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Phone', dataIndex: 'phone', key: 'phone', render: (v) => v || '—' },
    { 
      title: 'Role', 
      dataIndex: 'role', 
      key: 'role', 
      render: (role, record) => (
        record.role === 'admin' ? (
          <Tag color="red">admin</Tag>
        ) : (
          <Select
            value={role}
            size="small"
            style={{ width: 100 }}
            onChange={(newRole) => handleRoleChange(record._id, newRole)}
            options={[
              { value: 'customer', label: 'customer' },
              { value: 'saler', label: 'saler' }
            ]}
          />
        )
      )
    },
    { title: 'Address', dataIndex: 'address', key: 'address', ellipsis: true, render: (v) => v || '—' },
  ];

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <Typography.Text type="secondary">
          {filteredList.length} of {list.length} users
        </Typography.Text>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button type="primary" onClick={() => setModalVisible(true)}>
            Add User
          </Button>
          <Input.Search
            allowClear
            placeholder="Search by name, email, phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 260 }}
          />
          <Select
            allowClear
            placeholder="Role"
            value={roleFilter}
            onChange={setRoleFilter}
            style={{ width: 140 }}
            options={[
              { value: 'admin', label: 'admin' },
              { value: 'saler', label: 'saler' },
              { value: 'customer', label: 'customer' },
            ]}
          />
        </div>
      </div>
      <Table columns={columns} dataSource={filteredList} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} />
      
      <Modal
        title="Add New User"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateUser}>
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please enter name' }]}
          >
            <Input placeholder="Enter name" />
          </Form.Item>
          
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter email' },
              { type: 'email', message: 'Please enter valid email' }
            ]}
          >
            <Input placeholder="Enter email" />
          </Form.Item>
          
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please enter password' }]}
          >
            <Input.Password placeholder="Enter password" />
          </Form.Item>
          
          <Form.Item name="phone" label="Phone">
            <Input placeholder="Enter phone number" />
          </Form.Item>
          
          <Form.Item name="address" label="Address">
            <Input.TextArea rows={2} placeholder="Enter address" />
          </Form.Item>
          
          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: 'Please select role' }]}
          >
            <Select placeholder="Select role">
              <Select.Option value="customer">Customer</Select.Option>
              <Select.Option value="saler">Saler</Select.Option>
            </Select>
          </Form.Item>
          
          <Form.Item>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button onClick={() => setModalVisible(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit">Create User</Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
