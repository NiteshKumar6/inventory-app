import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getOrder, deleteOrder } from '../services/api';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrder(id).then(r => setOrder(r.data)).catch(() => toast.error('Order not found')).finally(() => setLoading(false));
  }, [id]);

  const cancel = async () => {
    if (!window.confirm('Cancel this order? Stock will be restored.')) return;
    try { await deleteOrder(id); toast.success('Order cancelled'); navigate('/orders'); }
    catch (e) { toast.error(e.message); }
  };

  if (loading) return <div className="loading">Loading…</div>;
  if (!order) return <div className="error-banner">Order not found</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Order #{order.id}</div>
          <div className="page-subtitle"><Link to="/orders" className="link">← Back to Orders</Link></div>
        </div>
        <button className="btn btn-danger" onClick={cancel}>Cancel Order</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 12, color: 'var(--text-2)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Customer</div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{order.customer?.full_name}</div>
          <div className="text-muted">{order.customer?.email}</div>
          <div className="text-muted">{order.customer?.phone}</div>
        </div>
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 12, color: 'var(--text-2)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Order Info</div>
          <div><span className="text-muted">Status: </span><span className="badge badge-accent">{order.status}</span></div>
          <div style={{ marginTop: 6 }}><span className="text-muted">Date: </span>{new Date(order.created_at).toLocaleString()}</div>
          <div style={{ marginTop: 6, fontSize: 20, fontWeight: 700 }}>Total: ${order.total_amount.toFixed(2)}</div>
        </div>
      </div>

      <div className="card">
        <div style={{ fontWeight: 700, marginBottom: 14 }}>Order Items</div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Product</th><th>SKU</th><th>Unit Price</th><th>Qty</th><th>Subtotal</th></tr></thead>
            <tbody>
              {order.items.map(item => (
                <tr key={item.id}>
                  <td>{item.product?.name || `Product #${item.product_id}`}</td>
                  <td><span className="sku-tag">{item.product?.sku || '—'}</span></td>
                  <td>${item.unit_price.toFixed(2)}</td>
                  <td>{item.quantity}</td>
                  <td><strong>${(item.unit_price * item.quantity).toFixed(2)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
