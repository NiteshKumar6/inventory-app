import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getCustomers, createCustomer, deleteCustomer } from '../services/api';

function CustomerModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.email) return toast.error('Name and email are required');
    setLoading(true);
    try { await createCustomer(form); toast.success('Customer added'); onSaved(); }
    catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">Add Customer</div>
        <form onSubmit={submit}>
          <div className="form-group"><label>Full Name *</label><input value={form.full_name} onChange={set('full_name')} placeholder="John Doe" /></div>
          <div className="form-group"><label>Email *</label><input type="email" value={form.email} onChange={set('email')} placeholder="john@example.com" /></div>
          <div className="form-group"><label>Phone</label><input value={form.phone} onChange={set('phone')} placeholder="+1 555 000 0000" /></div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Add Customer'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = () => { setLoading(true); getCustomers().then(r => setCustomers(r.data)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const remove = async (c) => {
    if (!window.confirm(`Delete "${c.full_name}"? This may affect their orders.`)) return;
    try { await deleteCustomer(c.id); toast.success('Customer deleted'); load(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Customers</div><div className="page-subtitle">{customers.length} customers total</div></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Customer</button>
      </div>

      {loading ? <div className="loading">Loading…</div> : (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {customers.length === 0 ? (
                <tr><td colSpan={6}><div className="empty-state"><div className="empty-icon">◉</div><p>No customers yet.</p></div></td></tr>
              ) : customers.map(c => (
                <tr key={c.id}>
                  <td className="text-muted">#{c.id}</td>
                  <td><strong>{c.full_name}</strong></td>
                  <td>{c.email}</td>
                  <td>{c.phone || <span className="text-muted">—</span>}</td>
                  <td className="text-muted">{new Date(c.created_at).toLocaleDateString()}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => remove(c)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && <CustomerModal onClose={() => setShowModal(false)} onSaved={() => { setShowModal(false); load(); }} />}
    </div>
  );
}
