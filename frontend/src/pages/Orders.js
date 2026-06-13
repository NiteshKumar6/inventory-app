import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { getOrders, createOrder, deleteOrder, getCustomers, getProducts } from '../services/api';

function OrderModal({ onClose, onSaved }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getCustomers().then(r => setCustomers(r.data));
    getProducts().then(r => setProducts(r.data));
  }, []);

  const addItem = () => setItems(i => [...i, { product_id: '', quantity: 1 }]);
  const removeItem = (idx) => setItems(i => i.filter((_, j) => j !== idx));
  const setItem = (idx, k) => (e) => setItems(items.map((it, j) => j === idx ? { ...it, [k]: e.target.value } : it));

  const submit = async (e) => {
    e.preventDefault();
    if (!customerId) return toast.error('Select a customer');
    if (items.some(i => !i.product_id || !i.quantity)) return toast.error('Complete all order items');
    setLoading(true);
    try {
      await createOrder({ customer_id: parseInt(customerId), items: items.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) })) });
      toast.success('Order created');
      onSaved();
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const getTotal = () => items.reduce((sum, item) => {
    const p = products.find(p => p.id === parseInt(item.product_id));
    return sum + (p ? p.price * (parseInt(item.quantity) || 0) : 0);
  }, 0);

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 560 }}>
        <div className="modal-title">Create Order</div>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Customer *</label>
            <select value={customerId} onChange={e => setCustomerId(e.target.value)}>
              <option value="">Select customer…</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>)}
            </select>
          </div>

          <div style={{ marginBottom: 8, fontWeight: 600, fontSize: 12, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Order Items</div>
          {items.map((item, idx) => (
            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 32px', gap: 8, marginBottom: 8, alignItems: 'end' }}>
              <div>
                <select value={item.product_id} onChange={setItem(idx, 'product_id')}>
                  <option value="">Select product…</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} (${p.price.toFixed(2)}) — Stock: {p.quantity}</option>)}
                </select>
              </div>
              <input type="number" min="1" value={item.quantity} onChange={setItem(idx, 'quantity')} placeholder="Qty" />
              {items.length > 1 && <button type="button" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--danger)', borderRadius: 6, cursor: 'pointer', padding: '0 8px', height: 36 }} onClick={() => removeItem(idx)}>✕</button>}
            </div>
          ))}
          <button type="button" className="btn btn-ghost btn-sm" onClick={addItem} style={{ marginBottom: 16 }}>+ Add Item</button>

          {getTotal() > 0 && <div style={{ background: 'var(--accent-dim)', border: '1px solid var(--accent)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontWeight: 700 }}>
            Estimated Total: ${getTotal().toFixed(2)}
          </div>}

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Placing…' : 'Place Order'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = () => { setLoading(true); getOrders().then(r => setOrders(r.data)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const cancel = async (o) => {
    if (!window.confirm(`Cancel order #${o.id}? Stock will be restored.`)) return;
    try { await deleteOrder(o.id); toast.success('Order cancelled'); load(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Orders</div><div className="page-subtitle">{orders.length} orders total</div></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Order</button>
      </div>

      {loading ? <div className="loading">Loading…</div> : (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">◎</div><p>No orders yet.</p></div></td></tr>
              ) : orders.map(o => (
                <tr key={o.id}>
                  <td><Link to={`/orders/${o.id}`} className="link">#{o.id}</Link></td>
                  <td>{o.customer?.full_name || `Customer #${o.customer_id}`}</td>
                  <td>{o.items?.length || 0} item(s)</td>
                  <td><strong>${o.total_amount.toFixed(2)}</strong></td>
                  <td><span className="badge badge-accent">{o.status}</span></td>
                  <td className="text-muted">{new Date(o.created_at).toLocaleDateString()}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => cancel(o)}>Cancel</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && <OrderModal onClose={() => setShowModal(false)} onSaved={() => { setShowModal(false); load(); }} />}
    </div>
  );
}
