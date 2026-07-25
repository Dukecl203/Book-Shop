import { useState, useEffect, useRef } from 'react';
import { Button, Table, Modal, Form, Input, InputNumber, Space, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { admin } from '../../api';
import { useToast } from '../../context/ToastContext';

export default function AdminPublishers() {
  const { addToast } = useToast();
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [search, setSearch] = useState('');
  const imageInputRef = useRef(null);
  const [form] = Form.useForm();
  const imageUrl = Form.useWatch('image', form);

  const load = () => {
    setLoading(true);
    admin.publishers.list().then((r) => { setList(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (p) => { setEditing(p); form.setFieldsValue({ name: p.name, address: p.address || '', phone: p.phone || '', website: p.website || '', description: p.description || '', history: p.history || '', achievements: p.achievements || '', founded_year: p.founded_year || undefined, image: p.image || '' }); setModalOpen(true); };
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = /^image\/(jpeg|jpg|png|gif|webp|bmp|tiff|svg\+xml|x-ms-bmp)$/i.test(file.type) || /\.(jpe?g|png|gif|webp|bmp|tiff?|svg)$/i.test(file.name || '');
    if (!ok) { addToast('Use an image file (JPEG, PNG, GIF, WebP, BMP, TIFF)', 'error'); return; }
    setUploadingImage(true);
    admin.images.upload(file, 'publisher', editing?._id)
      .then((r) => { const url = r.data?.data?.url || r.data?.url; if (url) form.setFieldValue('image', url); addToast('Image uploaded'); })
      .catch((err) => addToast(err.response?.data?.message || 'Upload failed', 'error'))
      .finally(() => setUploadingImage(false));
    e.target.value = '';
  };
  const onFinish = (vals) => {
    const payload = { ...vals, founded_year: vals.founded_year ? Number(vals.founded_year) : undefined, image: vals.image || undefined };
    const promise = editing ? admin.publishers.update(editing._id, payload) : admin.publishers.create(payload);
    promise.then(() => { setModalOpen(false); load(); }).catch(() => {});
  };
  const remove = (id) => { if (window.confirm('Delete?')) admin.publishers.delete(id).then(load); };

  const filteredList = list.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [p.name, p.address, p.phone].some((v) => (v || '').toLowerCase().includes(q));
  });

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Address', dataIndex: 'address', key: 'address', render: (v) => v || '—' },
    { title: 'Phone', dataIndex: 'phone', key: 'phone', render: (v) => v || '—' },
    { title: '', key: 'actions', render: (_, r) => <Space><Button size="small" onClick={() => openEdit(r)}>Edit</Button><Button size="small" danger onClick={() => remove(r._id)}>Delete</Button></Space> },
  ];

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <Typography.Text type="secondary">
          {filteredList.length} of {list.length} publishers
        </Typography.Text>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Input.Search
            allowClear
            placeholder="Search by name, address, phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 260 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Publisher</Button>
        </div>
      </div>
      <Table columns={columns} dataSource={filteredList} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} />
      <Modal title={editing ? 'Edit Publisher' : 'Add Publisher'} open={modalOpen} onCancel={() => setModalOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="image" label="Logo / image">
            <Input placeholder="Image URL" />
          </Form.Item>
          <div style={{ marginBottom: 16 }}>
            <input ref={imageInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} disabled={uploadingImage} />
            <Button type="button" size="small" loading={uploadingImage} onClick={() => imageInputRef.current?.click()}>Upload image</Button>
          </div>
          {imageUrl && <div style={{ marginBottom: 16 }}><img src={imageUrl} alt="Publisher" style={{ maxWidth: 120, maxHeight: 120, objectFit: 'cover', borderRadius: 8 }} onError={(e) => e.target.style.display = 'none'} /></div>}
          <Form.Item name="description" label="Description"><Input placeholder="Short tagline" /></Form.Item>
          <Form.Item name="address" label="Address"><Input /></Form.Item>
          <Form.Item name="phone" label="Phone"><Input /></Form.Item>
          <Form.Item name="website" label="Website"><Input /></Form.Item>
          <Form.Item name="founded_year" label="Founded year"><InputNumber min={1000} max={2100} style={{ width: '100%' }} placeholder="e.g. 1924" /></Form.Item>
          <Form.Item name="history" label="History"><Input.TextArea rows={3} placeholder="Company history" /></Form.Item>
          <Form.Item name="achievements" label="Achievements"><Input.TextArea rows={2} placeholder="Awards, bestsellers" /></Form.Item>
          <Form.Item><Space><Button onClick={() => setModalOpen(false)}>Cancel</Button><Button type="primary" htmlType="submit">Save</Button></Space></Form.Item>
        </Form>
      </Modal>
    </>
  );
}
