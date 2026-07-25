import { useState, useEffect } from 'react';
import { Table, Select, Typography, Tag, Input } from 'antd';
import { admin } from '../../api';

const statusColors = { pending: 'warning', confirmed: 'processing', shipping: 'blue', completed: 'success', cancelled: 'default' };

export default function AdminOrders() {
  const [list, setList] = useState([]);
  const [statusFilter, setStatusFilter] = useState(undefined);
  const [salerFilter, setSalerFilter] = useState(undefined);
  const [salers, setSalers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    const params = {};
    if (statusFilter) params.status = statusFilter;
    if (salerFilter) params.saler_id = salerFilter;
    admin.orders.list({ ...params, limit: 5000 }).then((r) => { setList(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };
  
  useEffect(() => {
    // Load salers for filter dropdown
    admin.salers.list().then((r) => setSalers(r.data.data || [])).catch(() => {});
  }, []);
  
  useEffect(() => { load(); }, [statusFilter, salerFilter]);

  const updateStatus = (id, status) => admin.orders.updateStatus(id, status).then(load);

  const filteredList = list.filter((o) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const fields = [
      o._id,
      o.user_id?.name,
      o.user_id?.email,
      o.saler_id?.name,
      o.saler_id?.email,
    ].map((v) => (v || '').toLowerCase());
    return fields.some((f) => f.includes(q));
  });

  const columns = [
    { title: 'Order', dataIndex: '_id', key: 'id', render: (id) => <Typography.Text code>{id?.slice(-8)}</Typography.Text> },
    { title: 'Customer', key: 'user', render: (_, r) => `${r.user_id?.name} (${r.user_id?.email})` },
    { title: 'Saler', key: 'saler', render: (_, r) => r.saler_id ? `${r.saler_id.name}` : 'N/A' },
    { title: 'Date', dataIndex: 'order_date', key: 'date', render: (d) => new Date(d).toLocaleString() },
    { title: 'Total', dataIndex: 'total_amount', key: 'total', render: (t) => `$${Number(t).toFixed(2)}` },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <Tag color={statusColors[s]}>{s}</Tag> },
    { title: 'Actions', key: 'actions', render: (_, r) => <Select size="small" value={r.status} onChange={(v) => updateStatus(r._id, v)} style={{ width: 120 }} options={['pending', 'confirmed', 'shipping', 'completed', 'cancelled'].map((s) => ({ value: s, label: s }))} /> },
  ];

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <Typography.Text type="secondary">
          {filteredList.length} of {list.length} orders
        </Typography.Text>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Input.Search
            allowClear
            placeholder="Search order, customer, or saler"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 260 }}
          />
          <Select 
            placeholder="All statuses" 
            allowClear 
            value={statusFilter} 
            onChange={setStatusFilter} 
            style={{ width: 140 }} 
            options={[
              { value: 'pending', label: 'pending' }, 
              { value: 'confirmed', label: 'confirmed' }, 
              { value: 'shipping', label: 'shipping' }, 
              { value: 'completed', label: 'completed' }, 
              { value: 'cancelled', label: 'cancelled' }
            ]} 
          />
          <Select
            placeholder="All salers"
            allowClear
            value={salerFilter}
            onChange={setSalerFilter}
            style={{ width: 160 }}
            options={salers.map(s => ({ value: s._id, label: s.name }))}
          />
        </div>
      </div>
      <Table columns={columns} dataSource={filteredList} rowKey="_id" loading={loading} pagination={{ pageSize: 25, showSizeChanger: true, pageSizeOptions: ['25', '50', '100'], showTotal: (t) => `Total ${t} orders` }} />
    </>
  );
}
