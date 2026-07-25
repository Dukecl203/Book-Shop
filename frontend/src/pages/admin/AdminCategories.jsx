import { useState, useEffect } from 'react';
import { Button, Table, Modal, Form, Input, Select, Space, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { admin } from '../../api';

export default function AdminCategories() {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [form] = Form.useForm();

  const load = () => {
    setLoading(true);
    admin.categories.list().then((r) => { setList(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c); form.setFieldsValue({ name: c.name, description: c.description || '', parent_category_id: c.parent_category_id?._id || undefined }); setModalOpen(true); };
  const onFinish = (vals) => {
    const payload = { ...vals, parent_category_id: vals.parent_category_id || undefined };
    const promise = editing ? admin.categories.update(editing._id, payload) : admin.categories.create(payload);
    promise.then(() => { setModalOpen(false); load(); });
  };
  const remove = (id) => { if (window.confirm('Delete?')) admin.categories.delete(id).then(load); };

  const filteredList = list.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [c.name, c.description].some((v) => (v || '').toLowerCase().includes(q));
  });

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Description', dataIndex: 'description', key: 'desc', render: (v) => v || '—' },
    { title: 'Parent', dataIndex: ['parent_category_id', 'name'], key: 'parent', render: (_, r) => r.parent_category_id?.name || '—' },
    { title: '', key: 'actions', render: (_, r) => <Space><Button size="small" onClick={() => openEdit(r)}>Edit</Button><Button size="small" danger onClick={() => remove(r._id)}>Delete</Button></Space> },
  ];

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <Typography.Text type="secondary">
          {filteredList.length} of {list.length} categories
        </Typography.Text>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Input.Search
            allowClear
            placeholder="Search by name or description"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 260 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Category</Button>
        </div>
      </div>
      <Table columns={columns} dataSource={filteredList} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} />
      <Modal title={editing ? 'Edit Category' : 'Add Category'} open={modalOpen} onCancel={() => setModalOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="Description"><Input /></Form.Item>
          <Form.Item name="parent_category_id" label="Parent"><Select allowClear options={list.filter((x) => x._id !== editing?._id).map((c) => ({ value: c._id, label: c.name }))} /></Form.Item>
          <Form.Item><Space><Button onClick={() => setModalOpen(false)}>Cancel</Button><Button type="primary" htmlType="submit">Save</Button></Space></Form.Item>
        </Form>
      </Modal>
    </>
  );
}
