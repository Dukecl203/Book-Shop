import { useState, useEffect, useRef } from 'react';
import { Button, Table, Modal, Form, Input, InputNumber, Select, Checkbox, Typography, Space, Image } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { admin, categories } from '../../api';
import { useToast } from '../../context/ToastContext';

const { TextArea } = Input;

export default function AdminBooks() {
  const { addToast } = useToast();
  const [list, setList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [publishersList, setPublishersList] = useState([]);
  const [authorsList, setAuthorsList] = useState([]);
  const [salersList, setSalersList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState();
  const [form] = Form.useForm();
  const coverInputRef = useRef(null);
  const coverUrl = Form.useWatch('cover_image', form);

  const load = () => admin.books.list({ limit: 5000 }).then((r) => { setList(r.data.data || []); setLoading(false); });
  useEffect(() => { load(); }, []);
  useEffect(() => {
    categories.list().then((r) => setCategoriesList(r.data.data || []));
    admin.publishers.list().then((r) => setPublishersList(r.data.data || []));
    admin.authors.list().then((r) => setAuthorsList(r.data.data || []));
    admin.salers.list().then((r) => setSalersList(r.data.data || [])).catch(() => {});
  }, []);

  const openCreate = () => { setEditing(null); form.resetFields(); form.setFieldsValue({ stock_quantity: 0, featured: false, author_ids: [] }); setModalOpen(true); };
  const openEdit = (b) => {
    setEditing(b);
    form.setFieldsValue({
      title: b.title,
      isbn: b.isbn || '',
      description: b.description || '',
      price: b.price,
      stock_quantity: b.stock_quantity ?? 0,
      category_id: b.category_id?._id || undefined,
      publisher_id: b.publisher_id?._id || undefined,
      publication_year: b.publication_year || undefined,
      language: b.language || '',
      pages: b.pages || undefined,
      cover_image: b.cover_image || '',
      sample_text: b.sample_text || '',
      featured: !!b.featured,
      author_ids: (b.authors || []).map((a) => a._id),
      saler_id: b.saler_id?._id || b.saler_id || undefined,
    });
    setModalOpen(true);
  };

  const onFinish = (vals) => {
    const payload = {
      ...vals,
      category_id: vals.category_id || undefined,
      publisher_id: vals.publisher_id || undefined,
      saler_id: vals.saler_id || undefined,
      publication_year: vals.publication_year ? Number(vals.publication_year) : undefined,
      pages: vals.pages ? Number(vals.pages) : undefined,
      author_ids: (vals.author_ids || []).filter(Boolean),
    };
    const promise = editing ? admin.books.update(editing._id, payload) : admin.books.create(payload);
    promise.then(() => { setModalOpen(false); addToast(editing ? 'Book updated' : 'Book added'); load(); }).catch(() => addToast('Failed', 'error'));
  };

  const remove = (id) => {
    if (!window.confirm('Delete this book?')) return;
    admin.books.delete(id).then(() => { addToast('Book deleted'); load(); }).catch(() => addToast('Failed', 'error'));
  };

  const handleCoverUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = /^image\/(jpeg|jpg|png|gif|webp|bmp|tiff|svg\+xml|x-ms-bmp)$/i.test(file.type) || /\.(jpe?g|png|gif|webp|bmp|tiff?|svg)$/i.test(file.name || '');
    if (!ok) { addToast('Use an image file (JPEG, PNG, GIF, WebP, BMP, TIFF)', 'error'); return; }
    setUploadingCover(true);
    admin.books.uploadCover(file, editing?._id)
      .then((r) => { form.setFieldValue('cover_image', r.data.data?.url || r.data?.url || ''); addToast('Cover uploaded'); })
      .catch((err) => addToast(err.response?.data?.message || 'Upload failed', 'error'))
      .finally(() => setUploadingCover(false));
    e.target.value = '';
  };

  const filteredList = list.filter((b) => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || [b.title, b.isbn].some((v) => (v || '').toLowerCase().includes(q));
    const matchesCategory = !categoryFilter || b.category_id?._id === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const columns = [
    { title: 'Cover', dataIndex: 'cover_image', key: 'cover', width: 60, render: (url) => url ? <Image src={url} width={36} height={54} style={{ objectFit: 'cover', borderRadius: 4 }} /> : '—' },
    { title: 'Title', dataIndex: 'title', key: 'title' },
    { title: 'ISBN', dataIndex: 'isbn', key: 'isbn', render: (v) => v || '—' },
    { title: 'Price', dataIndex: 'price', key: 'price', render: (p) => `$${Number(p).toFixed(2)}` },
    { title: 'Stock', dataIndex: 'stock_quantity', key: 'stock', render: (s, r) => <>{s} {s <= 5 && <Typography.Text type="warning">Low</Typography.Text>}</> },
    { title: 'Category', dataIndex: ['category_id', 'name'], key: 'category', render: (_, r) => r.category_id?.name || '—' },
    { title: 'Saler', key: 'saler', width: 120, render: (_, r) => r.saler_id?.name || '—' },
    { title: '', key: 'actions', render: (_, r) => <Space><Button size="small" onClick={() => openEdit(r)}>Edit</Button><Button size="small" danger onClick={() => remove(r._id)}>Delete</Button></Space> },
  ];

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <Typography.Text type="secondary">
          {filteredList.length} of {list.length} books
        </Typography.Text>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Input.Search
            allowClear
            placeholder="Search by title or ISBN"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 220 }}
          />
          <Select
            allowClear
            placeholder="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            style={{ width: 180 }}
            options={categoriesList.map((c) => ({ value: c._id, label: c.name }))}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Book</Button>
        </div>
      </div>
      <Table columns={columns} dataSource={filteredList} rowKey="_id" loading={loading} pagination={{ pageSize: 25, showSizeChanger: true, pageSizeOptions: ['25', '50', '100', '200'], showTotal: (t) => `Total ${t} books` }} />
      <Modal title={editing ? 'Edit Book' : 'Add Book'} open={modalOpen} onCancel={() => setModalOpen(false)} footer={null} width={640}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="cover_image" label="Cover image">
            <Input placeholder="Image URL" />
          </Form.Item>
          <div style={{ marginBottom: 16 }}>
            <input ref={coverInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleCoverUpload} disabled={uploadingCover} />
            <Button type="button" loading={uploadingCover} size="small" onClick={() => coverInputRef.current?.click()}>Upload image</Button>
          </div>
          {coverUrl && <div style={{ marginBottom: 16 }}><img src={coverUrl} alt="Preview" style={{ maxWidth: 120, maxHeight: 180, objectFit: 'cover', borderRadius: 4 }} onError={(e) => e.target.style.display = 'none'} /></div>}
          <Form.Item name="isbn" label="ISBN"><Input /></Form.Item>
          <Space style={{ width: '100%' }}><Form.Item name="price" label="Price" rules={[{ required: true }]}><InputNumber min={0} step={0.01} style={{ width: 120 }} /></Form.Item><Form.Item name="stock_quantity" label="Stock"><InputNumber min={0} style={{ width: 100 }} /></Form.Item></Space>
          <Space style={{ width: '100%' }} wrap>
            <Form.Item name="category_id" label="Category"><Select allowClear style={{ width: 180 }} options={categoriesList.map((c) => ({ value: c._id, label: c.name }))} /></Form.Item>
            <Form.Item name="publisher_id" label="Publisher"><Select allowClear style={{ width: 180 }} options={publishersList.map((p) => ({ value: p._id, label: p.name }))} /></Form.Item>
            <Form.Item name="saler_id" label="Saler (who sells this book)"><Select allowClear placeholder="Optional" style={{ width: 220 }} options={salersList.map((s) => ({ value: s._id, label: `${s.name} (${s.email})` }))} /></Form.Item>
          </Space>
          <Space><Form.Item name="publication_year" label="Year"><InputNumber min={1900} style={{ width: 100 }} /></Form.Item><Form.Item name="language" label="Language"><Input style={{ width: 120 }} /></Form.Item><Form.Item name="pages" label="Pages"><InputNumber min={0} style={{ width: 80 }} /></Form.Item></Space>
          <Form.Item name="description" label="Description"><TextArea rows={2} /></Form.Item>
          <Form.Item name="sample_text" label="First chapter / sample"><TextArea rows={4} placeholder="Sample text for customers to read" /></Form.Item>
          <Form.Item name="featured" valuePropName="checked"><Checkbox>Featured on homepage</Checkbox></Form.Item>
          <Form.Item name="author_ids" label="Authors">
            <Select
              mode="multiple"
              placeholder="Search and select authors"
              allowClear
              showSearch
              optionFilterProp="label"
              filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes((input || '').toLowerCase())}
              options={authorsList.map((a) => ({ value: a._id, label: a.name }))}
              style={{ width: '100%' }}
              maxTagCount="responsive"
            />
          </Form.Item>
          <Form.Item><Space><Button onClick={() => setModalOpen(false)}>Cancel</Button><Button type="primary" htmlType="submit">Save</Button></Space></Form.Item>
        </Form>
      </Modal>
    </>
  );
}
