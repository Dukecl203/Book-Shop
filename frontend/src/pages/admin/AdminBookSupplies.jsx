import { useState, useEffect } from 'react';
import { Button, Table, Modal, Form, InputNumber, Select, Space, Typography, Input } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { admin } from '../../api';

export default function AdminBookSupplies() {
  const [list, setList] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [books, setBooks] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    admin.bookSupplies.list().then((r) => { setList(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);
  useEffect(() => {
    admin.suppliers.list().then((r) => setSuppliers(r.data.data || []));
    admin.books.list({ limit: 500 }).then((r) => setBooks(r.data.data || []));
  }, []);

  const openCreate = () => { form.resetFields(); setModalOpen(true); };
  const onFinish = (vals) => {
    admin.bookSupplies.create({ supplier_id: vals.supplier_id, book_id: vals.book_id, quantity: vals.quantity, cost_price: vals.cost_price }).then(() => { setModalOpen(false); load(); });
  };

  const filteredList = list.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const supplierName = r.supplier_id?.name || r.supplier_id;
    const bookTitle = r.book_id?.title || r.book_id;
    return [supplierName, bookTitle].some((v) => (v || '').toLowerCase().includes(q));
  });

  const columns = [
    { title: 'Date', dataIndex: 'supply_date', key: 'date', render: (d) => new Date(d).toLocaleDateString() },
    { title: 'Supplier', key: 'supplier', render: (_, r) => r.supplier_id?.name || r.supplier_id },
    { title: 'Book', key: 'book', render: (_, r) => r.book_id?.title || r.book_id },
    { title: 'Qty', dataIndex: 'quantity', key: 'qty' },
    { title: 'Cost', dataIndex: 'cost_price', key: 'cost', render: (c) => `$${Number(c).toFixed(2)}` },
  ];

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <Typography.Text type="secondary">
          {filteredList.length} of {list.length} supply records
        </Typography.Text>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Input.Search
            allowClear
            placeholder="Search by supplier or book"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 240 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Record Supply</Button>
        </div>
      </div>
      <Table columns={columns} dataSource={filteredList} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} />
      <Modal title="Record Supply" open={modalOpen} onCancel={() => setModalOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="book_id" label="Book" rules={[{ required: true }]}><Select showSearch optionFilterProp="label" options={books.map((b) => ({ value: b._id, label: b.title }))} /></Form.Item>
          <Form.Item name="supplier_id" label="Supplier" rules={[{ required: true }]}><Select showSearch optionFilterProp="label" options={suppliers.map((s) => ({ value: s._id, label: s.name }))} /></Form.Item>
          <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="cost_price" label="Cost price" rules={[{ required: true }]}><InputNumber min={0} step={0.01} style={{ width: '100%' }} /></Form.Item>
          <Form.Item><Space><Button onClick={() => setModalOpen(false)}>Cancel</Button><Button type="primary" htmlType="submit">Save</Button></Space></Form.Item>
        </Form>
      </Modal>
    </>
  );
}
