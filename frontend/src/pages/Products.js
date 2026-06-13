import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../services/api';

function ProductModal({ product, onClose, onSaved }) {
  const isEdit = !!product;
  const [form, setForm] = useState({ name: '', sku: '', price: '', quantity: '', description: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) setForm({ name: product.name, sku: product.sku, price: product.price, quantity: product.quantity, description: product.description || '' });
  }, [product, isEdit]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.sku || !form.price || form.quantity === '') return toast.error('Please fill all required fields');
    setLoading(true);
    try {
      const payload = { ...form, price: parseFloat(form.price), quantity: parseInt(form.quantity) };
      if (isEdit) await updateProduct(product.id, payload);
      else await createProduct(payload);
      toast.success(isEdit ? 'Product updated' : 'Product created');
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">{isEdit ? 'Edit Product' : 'Add Product'}</div>
        <form onSubmit={submit}>
          <div className="form-group"><label>Name *</label><input value={form.name} onChange={set('name')} placeholder="e.g. Wireless Keyboard" /></div>
          <div className="form-row">
            <div className="form-group"><label>SKU *</label><input value={form.sku} onChange={set('sku')} placeholder="e.g. WK-001" /></div>
            <div className="form-group"><label>Price *</label><input type="number" step="0.01" min="0" value={form.price} onChange={set('price')} placeholder="0.00" /></div>
          </div>
          <div className="form-group"><label>Quantity *</label><input type="number" min="0" value={form.quantity} onChange={set('quantity')} placeholder="0" /></div>
          <div className="form-group"><label>Description</label><textarea value={form.description} onChange={set('description')} rows={2} placeholder="Optional description" /></div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving…' : isEdit ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | product obj

  const load = () => { setLoading(true); getProducts().then(r => setProducts(r.data)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try { await deleteProduct(p.id); toast.success('Product deleted'); load(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Products</div><div className="page-subtitle">{products.length} products total</div></div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>+ Add Product</button>
      </div>

      {loading ? <div className="loading">Loading…</div> : (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
            <tbody>
              {products.length === 0 ? (
                <tr><td colSpan={5}><div className="empty-state"><div className="empty-icon">◈</div><p>No products yet. Add your first one.</p></div></td></tr>
              ) : products.map(p => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong>{p.description && <div className="text-sm text-muted">{p.description}</div>}</td>
                  <td><span className="sku-tag">{p.sku}</span></td>
                  <td>${p.price.toFixed(2)}</td>
                  <td>
                    <span className={`badge ${p.quantity === 0 ? 'badge-danger' : p.quantity <= 10 ? 'badge-warning' : 'badge-success'}`}>
                      {p.quantity}
                    </span>
                  </td>
                  <td><div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setModal(p)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(p)}>Delete</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <ProductModal
          product={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
}
