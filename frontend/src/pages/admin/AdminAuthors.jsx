import { useState, useEffect, useMemo, useRef } from 'react';
import { Button, Table, Modal, Form, Input, Select, Space, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { admin } from '../../api';
import { countries } from '../../data/countries';
import { useToast } from '../../context/ToastContext';

export default function AdminAuthors() {
  const { addToast } = useToast();
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const imageInputRef = useRef(null);
  const [form] = Form.useForm();
  const imageUrl = Form.useWatch('image', form);
  const [search, setSearch] = useState('');

  const nationalityOptions = useMemo(() => {
    const opts = countries.map((c) => ({ value: c, label: c }));
    if (editing?.nationality && !countries.includes(editing.nationality)) {
      opts.push({ value: editing.nationality, label: `${editing.nationality} (current)` });
    }
    return opts;
  }, [editing?.nationality]);

  const load = () => {
    setLoading(true);
    admin.authors.list().then((r) => { setList(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (a) => { setEditing(a); form.setFieldsValue({ name: a.name, biography: a.biography || '', nationality: a.nationality || '', birth_date: a.birth_date ? new Date(a.birth_date).toISOString().slice(0, 10) : '', history: a.history || '', achievements: a.achievements || '', image: a.image || '' }); setModalOpen(true); };
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = /^image\/(jpeg|jpg|png|gif|webp|bmp|tiff|svg\+xml|x-ms-bmp)$/i.test(file.type) || /\.(jpe?g|png|gif|webp|bmp|tiff?|svg)$/i.test(file.name || '');
    if (!ok) { addToast('Use an image file (JPEG, PNG, GIF, WebP, BMP, TIFF)', 'error'); return; }
    setUploadingImage(true);
    admin.images.upload(file, 'author', editing?._id)
      .then((r) => { const url = r.data?.data?.url || r.data?.url; if (url) form.setFieldValue('image', url); addToast('Image uploaded'); })
      .catch((err) => addToast(err.response?.data?.message || 'Upload failed', 'error'))
      .finally(() => setUploadingImage(false));
    e.target.value = '';
  };
  const onFinish = (vals) => {
    const payload = { ...vals, birth_date: vals.birth_date || undefined, image: vals.image || undefined };
    const promise = editing ? admin.authors.update(editing._id, payload) : admin.authors.create(payload);
    promise.then(() => { setModalOpen(false); load(); });
  };
  const remove = (id) => { if (window.confirm('Delete?')) admin.authors.delete(id).then(load); };

  const filteredList = list.filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [a.name, a.nationality].some((v) => (v || '').toLowerCase().includes(q));
  });

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Nationality', dataIndex: 'nationality', key: 'nat', render: (v) => v || '—' },
    { title: 'Birth', dataIndex: 'birth_date', key: 'birth', render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
    { title: '', key: 'actions', render: (_, r) => <Space><Button size="small" onClick={() => openEdit(r)}>Edit</Button><Button size="small" danger onClick={() => remove(r._id)}>Delete</Button></Space> },
  ];

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <Typography.Text type="secondary">
          {filteredList.length} of {list.length} authors
        </Typography.Text>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Input.Search
            allowClear
            placeholder="Search by name or nationality"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 240 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Author</Button>
        </div>
      </div>
      <Table columns={columns} dataSource={filteredList} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} />
      <Modal title={editing ? 'Edit Author' : 'Add Author'} open={modalOpen} onCancel={() => setModalOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="image" label="Profile image">
            <Input placeholder="Image URL" />
          </Form.Item>
          <div style={{ marginBottom: 16 }}>
            <input ref={imageInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} disabled={uploadingImage} />
            <Button type="button" size="small" loading={uploadingImage} onClick={() => imageInputRef.current?.click()}>Upload image</Button>
          </div>
          {imageUrl && <div style={{ marginBottom: 16 }}><img src={imageUrl} alt="Author" style={{ maxWidth: 120, maxHeight: 120, objectFit: 'cover', borderRadius: 8 }} onError={(e) => e.target.style.display = 'none'} /></div>}
          <Form.Item name="biography" label="Biography"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="history" label="History"><Input.TextArea rows={2} placeholder="Career / background" /></Form.Item>
          <Form.Item name="achievements" label="Achievements"><Input.TextArea rows={2} placeholder="Awards, notable works" /></Form.Item>
          <Form.Item name="nationality" label="Nationality">
            <Select
              showSearch
              allowClear
              placeholder="Select country"
              optionFilterProp="label"
              filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes((input || '').toLowerCase())}
              options={nationalityOptions}
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item name="birth_date" label="Birth date"><Input type="date" /></Form.Item>
          <Form.Item><Space><Button onClick={() => setModalOpen(false)}>Cancel</Button><Button type="primary" htmlType="submit">Save</Button></Space></Form.Item>
        </Form>
      </Modal>
    </>
  );
}
