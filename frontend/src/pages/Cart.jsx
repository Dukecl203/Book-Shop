import { Link } from 'react-router-dom';
import { Table, Button, Typography, Empty } from 'antd';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const { Title, Text } = Typography;
const containerStyle = { maxWidth: 1200, margin: '0 auto', padding: '0 16px' };

export default function Cart() {
  const { items, remove, setQty, totalAmount, totalItems, cartLineKey } = useCart();
  const { addToast } = useToast();

  if (items.length === 0) {
    return (
      <div style={{ ...containerStyle, textAlign: 'center', padding: 64 }}>
        <Title level={2}>Your Cart is Empty</Title>
        <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>Discover something to read.</Text>
        <Link to="/books"><Button type="primary" size="large">Browse Books</Button></Link>
      </div>
    );
  }

  const columns = [
    {
      title: 'Book',
      dataIndex: 'book_id',
      key: 'book',
      render: (_, it) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 48, height: 72, borderRadius: 4, overflow: 'hidden', background: '#f0f0f0', flexShrink: 0 }}>
            {it.book?.cover_image ? <img src={it.book.cover_image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#999' }}>—</div>}
          </div>
          <div>
            <div>{it.book?.title || it.book_id}</div>
            {(it.book?.saler_id?.name || it.saler_id) && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                Sold by: {it.book?.saler_id?.name || '—'}
              </Text>
            )}
          </div>
        </div>
      ),
    },
    { title: 'Price', dataIndex: 'price', key: 'price', render: (p) => `$${Number(p).toFixed(2)}` },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'qty',
      render: (qty, it) => {
        const maxQty = it.book?.stock_quantity ?? 999;
        return (
          <input
            type="number"
            min={1}
            max={maxQty}
            value={qty}
            onChange={(e) => {
              const raw = parseInt(e.target.value, 10) || 1;
              const clamped = Math.min(Math.max(1, raw), maxQty);
              if (raw > maxQty) addToast(`Max available: ${maxQty}`, 'info');
              setQty(cartLineKey(it), clamped);
            }}
            style={{ width: 72, padding: '4px 8px', borderRadius: 4, border: '1px solid #d9d9d9' }}
          />
        );
      },
    },
    { title: 'Subtotal', key: 'sub', render: (_, it) => <Text strong>${(it.price * it.quantity).toFixed(2)}</Text> },
    {
      title: '',
      key: 'action',
      render: (_, it) => <Button type="link" danger onClick={() => remove(cartLineKey(it))}>Remove</Button>,
    },
  ];

  return (
    <div style={containerStyle}>
      <Title level={2}>Shopping Cart</Title>
      <Text type="secondary">{totalItems} item{totalItems !== 1 ? 's' : ''}</Text>
      <Table columns={columns} dataSource={items} rowKey={(r) => cartLineKey(r)} pagination={false} style={{ marginTop: 24 }} />
      <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <Link to="/books"><Button>Continue Shopping</Button></Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Text strong style={{ fontSize: 18 }}>Total: ${totalAmount.toFixed(2)}</Text>
          <Link to="/checkout"><Button type="primary" size="large">Proceed to Checkout</Button></Link>
        </div>
      </div>
    </div>
  );
}
