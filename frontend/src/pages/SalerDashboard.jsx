import { useState, useEffect } from 'react';
import { Card, Typography, Form, Select, Input, Button, Table, InputNumber, message, Row, Col, Divider } from 'antd';
import { books, orders, admin, saler } from '../api';
import { useAuth } from '../context/AuthContext';

const { Title } = Typography;
const { Option } = Select;

export default function SalerDashboard() {
  const { user } = useAuth();
  const [form] = Form.useForm();
  const [customers, setCustomers] = useState([]);
  const [availableBooks, setAvailableBooks] = useState([]);
  const [selectedBooks, setSelectedBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recentOrders, setRecentOrders] = useState([]);
  const [createBookLoading, setCreateBookLoading] = useState(false);
  const [myBooks, setMyBooks] = useState([]);
  const [bookForm] = Form.useForm();

  useEffect(() => {
    // Load customers and books
    admin.users.list().then((r) => {
      const customerList = (r.data.data || []).filter(u => u.role === 'customer');
      setCustomers(customerList);
    }).catch(() => {});

    books.list({ limit: 1000 }).then((r) => {
      setAvailableBooks(r.data.data || []);
    }).catch(() => {});

    saler.myBooks().then((r) => {
      setMyBooks(r.data.data || []);
    }).catch(() => {});

    loadRecentOrders();
  }, []);

  const loadRecentOrders = () => {
    admin.orders.list({ saler_id: user._id, limit: 10 }).then((r) => {
      setRecentOrders(r.data.data || []);
    }).catch(() => {});
  };

  const handleCreateBook = async (vals) => {
    setCreateBookLoading(true);
    try {
      const payload = {
        title: vals.title.trim(),
        price: Number(vals.price),
        stock_quantity: Number(vals.stock_quantity || 0),
        description: vals.description || '',
      };
      const res = await saler.createBook(payload);
      const created = res.data.data;
      message.success('Book posted for sale');
      bookForm.resetFields();
      setMyBooks((prev) => [created, ...prev]);
      // refresh available list so saler can sell it immediately
      books.list({ limit: 1000 }).then((r) => setAvailableBooks(r.data.data || [])).catch(() => {});
    } catch (e) {
      message.error(e.response?.data?.message || 'Failed to post book');
    } finally {
      setCreateBookLoading(false);
    }
  };

  const addBook = () => {
    setSelectedBooks([...selectedBooks, { book_id: '', quantity: 1, price: 0 }]);
  };

  const removeBook = (index) => {
    setSelectedBooks(selectedBooks.filter((_, i) => i !== index));
  };

  const updateBook = (index, field, value) => {
    const updated = [...selectedBooks];
    updated[index][field] = value;
    
    if (field === 'book_id') {
      const book = availableBooks.find(b => b._id === value);
      if (book) {
        updated[index].price = book.price;
      }
    }
    
    setSelectedBooks(updated);
  };

  const handleSubmit = async (values) => {
    if (selectedBooks.length === 0) {
      message.error('Please add at least one book');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        customer_id: values.customer_id,
        items: selectedBooks.map(book => ({
          book_id: book.book_id,
          quantity: book.quantity
        })),
        shipping_address: values.shipping_address,
        payment_method: values.payment_method || 'cash'
      };

      await orders.createSalerOrder(orderData);
      message.success('Order created successfully!');
      form.resetFields();
      setSelectedBooks([]);
      loadRecentOrders();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  const total = selectedBooks.reduce((sum, book) => sum + (book.price * book.quantity), 0);

  const orderColumns = [
    {
      title: 'Order ID',
      dataIndex: '_id',
      key: '_id',
      render: (id) => id?.slice(-8)
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_, record) => record.user_id?.name
    },
    {
      title: 'Total',
      dataIndex: 'total_amount',
      key: 'total_amount',
      render: (amount) => `$${Number(amount).toFixed(2)}`
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status'
    },
    {
      title: 'Date',
      dataIndex: 'order_date',
      key: 'order_date',
      render: (date) => new Date(date).toLocaleDateString()
    }
  ];

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <Title level={2}>Saler Dashboard - {user?.name}</Title>

      <Row gutter={24}>
        <Col span={14}>
          <Card title="Create New Order" style={{ marginBottom: 24 }}>
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
              <Form.Item
                name="customer_id"
                label="Customer"
                rules={[{ required: true, message: 'Please select a customer' }]}
              >
                <Select placeholder="Select customer" showSearch optionFilterProp="children">
                  {customers.map(customer => (
                    <Option key={customer._id} value={customer._id}>
                      {customer.name} ({customer.email})
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="shipping_address"
                label="Shipping Address"
                rules={[{ required: true, message: 'Please enter shipping address' }]}
              >
                <Input.TextArea rows={2} placeholder="Enter shipping address" />
              </Form.Item>

              <Form.Item name="payment_method" label="Payment Method">
                <Select defaultValue="cash">
                  <Option value="cash">Cash</Option>
                  <Option value="card">Card</Option>
                  <Option value="transfer">Bank Transfer</Option>
                </Select>
              </Form.Item>

              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <strong>Books</strong>
                  <Button type="dashed" onClick={addBook}>Add Book</Button>
                </div>
                
                {selectedBooks.map((book, index) => (
                  <div key={index} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                    <Select
                      placeholder="Select book"
                      style={{ flex: 1 }}
                      value={book.book_id}
                      onChange={(value) => updateBook(index, 'book_id', value)}
                      showSearch
                      optionFilterProp="children"
                    >
                      {availableBooks.map(availableBook => (
                        <Option key={availableBook._id} value={availableBook._id}>
                          {availableBook.title} - ${availableBook.price}
                        </Option>
                      ))}
                    </Select>
                    <InputNumber
                      min={1}
                      placeholder="Qty"
                      value={book.quantity}
                      onChange={(value) => updateBook(index, 'quantity', value)}
                      style={{ width: 80 }}
                    />
                    <Input
                      value={`$${(book.price * book.quantity).toFixed(2)}`}
                      readOnly
                      style={{ width: 100 }}
                    />
                    <Button type="text" danger onClick={() => removeBook(index)}>×</Button>
                  </div>
                ))}
                
                {selectedBooks.length > 0 && (
                  <div style={{ textAlign: 'right', marginTop: 8 }}>
                    <strong>Total: ${total.toFixed(2)}</strong>
                  </div>
                )}
              </div>

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} disabled={selectedBooks.length === 0}>
                  Create Order
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col span={10}>
          <Card title="Recent Orders" size="small">
            <Table
              columns={orderColumns}
              dataSource={recentOrders}
              rowKey="_id"
              pagination={{ pageSize: 5 }}
              size="small"
            />
          </Card>

          <Divider />

          <Card title="Post New Book" size="small">
            <Form form={bookForm} layout="vertical" onFinish={handleCreateBook}>
              <Form.Item
                name="title"
                label="Title"
                rules={[{ required: true, message: 'Please enter book title' }]}
              >
                <Input placeholder="Book title" />
              </Form.Item>
              <Form.Item
                name="price"
                label="Price"
                rules={[{ required: true, message: 'Please enter price' }]}
              >
                <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item
                name="stock_quantity"
                label="Initial stock"
                rules={[{ required: true, message: 'Please enter stock' }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="description" label="Description">
                <Input.TextArea rows={2} placeholder="Short description (optional)" />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={createBookLoading} block>
                  Post Book For Sale
                </Button>
              </Form.Item>
            </Form>
          </Card>

          {myBooks.length > 0 && (
            <>
              <Divider />
              <Card title="Your Books" size="small">
                <Table
                  size="small"
                  rowKey="_id"
                  pagination={{ pageSize: 5 }}
                  dataSource={myBooks}
                  columns={[
                    { title: 'Title', dataIndex: 'title', key: 'title' },
                    { title: 'Price', dataIndex: 'price', key: 'price', render: (p) => `$${Number(p).toFixed(2)}` },
                    { title: 'Stock', dataIndex: 'stock_quantity', key: 'stock' },
                  ]}
                />
              </Card>
            </>
          )}
        </Col>
      </Row>
    </div>
  );
}