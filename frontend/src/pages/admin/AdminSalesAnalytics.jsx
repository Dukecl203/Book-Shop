import { useState, useEffect } from 'react';
import { Table, DatePicker, Typography, Card, Row, Col, Statistic } from 'antd';
import { admin } from '../../api';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

export default function AdminSalesAnalytics() {
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState([]);

  const load = () => {
    setLoading(true);
    const params = {};
    if (dateRange.length === 2) {
      params.start_date = dateRange[0].format('YYYY-MM-DD');
      params.end_date = dateRange[1].format('YYYY-MM-DD');
    }
    
    admin.analytics.salesBySaler(params)
      .then((r) => {
        setAnalytics(r.data.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [dateRange]);

  const totalSales = analytics.reduce((sum, item) => sum + item.totalSales, 0);
  const totalOrders = analytics.reduce((sum, item) => sum + item.orderCount, 0);
  const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

  const columns = [
    {
      title: 'Saler Name',
      dataIndex: 'saler_name',
      key: 'saler_name',
      render: (name) => name || 'Unknown'
    },
    {
      title: 'Email',
      dataIndex: 'saler_email',
      key: 'saler_email',
      render: (email) => email || 'Unknown'
    },
    {
      title: 'Total Sales',
      dataIndex: 'totalSales',
      key: 'totalSales',
      render: (amount) => `$${Number(amount).toFixed(2)}`,
      sorter: (a, b) => a.totalSales - b.totalSales,
      sortDirections: ['descend', 'ascend']
    },
    {
      title: 'Orders Count',
      dataIndex: 'orderCount',
      key: 'orderCount',
      sorter: (a, b) => a.orderCount - b.orderCount,
      sortDirections: ['descend', 'ascend']
    },
    {
      title: 'Avg Order Value',
      dataIndex: 'avgOrderValue',
      key: 'avgOrderValue',
      render: (amount) => `$${Number(amount).toFixed(2)}`,
      sorter: (a, b) => a.avgOrderValue - b.avgOrderValue,
      sortDirections: ['descend', 'ascend']
    }
  ];

  return (
    <>
      <div style={{ marginBottom: 24 }}>
        <Typography.Title level={3}>Sales Analytics by Saler</Typography.Title>
        <RangePicker
          value={dateRange}
          onChange={setDateRange}
          placeholder={['Start Date', 'End Date']}
          style={{ marginBottom: 16 }}
        />
      </div>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="Total Sales"
              value={totalSales}
              precision={2}
              prefix="$"
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Total Orders"
              value={totalOrders}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Average Order Value"
              value={avgOrderValue}
              precision={2}
              prefix="$"
            />
          </Card>
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={analytics}
        rowKey={(record) => record._id || 'unknown'}
        loading={loading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          pageSizeOptions: ['10', '25', '50'],
          showTotal: (total) => `Total ${total} salers`
        }}
        defaultSortOrder="descend"
        sortDirections={['descend', 'ascend']}
      />
    </>
  );
}