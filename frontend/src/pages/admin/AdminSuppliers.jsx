import { useState, useEffect } from 'react';
import { Button, Table, Modal, Form, Input, Select, Space, Typography, Input as AntInput } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { admin } from '../../api';

export default function AdminSuppliers() {
  const [list, setList] = useState([]);
  const [publishers, setPublishers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    admin.suppliers.list().then((r) => { setList(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);
  useEffect(() => { admin.publishers.list().then((r) => setPublishers(r.data.data || [])); }, []);

  const openCreate = () => { setEditing(null); form.resetFields(); form.setFieldsValue({ publisher_ids: [] }); setModalOpen(true); };
  const openEdit = (s) => { setEditing(s); form.setFieldsValue({ name: s.name, phone: s.phone || '', email: s.email || '', address: s.address || '', publisher_ids: (s.publisher_ids || []).map((p) => typeof p === 'object' ? p._id : p) }); setModalOpen(true); };
  const onFinish = (vals) => {
    const payload = { ...vals, publisher_ids: vals.publisher_ids || [] };
    const promise = editing ? admin.suppliers.update(editing._id, payload) : admin.suppliers.create(payload);
    promise.then(() => { setModalOpen(false); load(); });
  };
  const remove = (id) => { if (window.confirm('Delete?')) admin.suppliers.delete(id).then(load); };

  const filteredList = list.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const publisherNames = (s.publisher_ids || []).map((p) => (typeof p === 'object' ? p.name : p)).join(', ');
    return [s.name, s.phone, s.email, s.address, publisherNames].some((v) => (v || '').toLowerCase().includes(q));
  });

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Phone', dataIndex: 'phone', key: 'phone', render: (v) => v || '—' },
    { title: 'Email', dataIndex: 'email', key: 'email', render: (v) => v || '—' },
    { title: 'Publishers', key: 'pubs', render: (_, r) => (r.publisher_ids || []).map((p) => typeof p === 'object' ? p.name : p).filter(Boolean).join(', ') || '—' },
    { title: '', key: 'actions', render: (_, r) => <Space><Button size="small" onClick={() => openEdit(r)}>Edit</Button><Button size="small" danger onClick={() => remove(r._id)}>Delete</Button></Space> },
  ];

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <Typography.Text type="secondary">
          {filteredList.length} of {list.length} suppliers
        </Typography.Text>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <AntInput.Search
            allowClear
            placeholder="Search by name, email, publisher"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 260 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Supplier</Button>
        </div>
      </div>
      <Table columns={columns} dataSource={filteredList} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} />
      <Modal title={editing ? 'Edit Supplier' : 'Add Supplier'} open={modalOpen} onCancel={() => setModalOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="phone" label="Phone"><Input /></Form.Item>
          <Form.Item name="email" label="Email"><Input /></Form.Item>
          <Form.Item name="address" label="Address"><Input /></Form.Item>
          <Form.Item name="publisher_ids" label="Publishers supplied"><Select mode="multiple" allowClear options={publishers.map((p) => ({ value: p._id, label: p.name }))} /></Form.Item>
          <Form.Item><Space><Button onClick={() => setModalOpen(false)}>Cancel</Button><Button type="primary" htmlType="submit">Save</Button></Space></Form.Item>
        </Form>
      </Modal>
    </>
  );
}
