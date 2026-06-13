import React, { useEffect, useState } from 'react';
import { getDashboard } from '../services/api';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard…</div>;
  if (error) return <div className="error-banner">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Overview of your inventory and orders</div>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{data.total_products}</div>
          <div className="stat-icon">◈</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Customers</div>
          <div className="stat-value">{data.total_customers}</div>
          <div className="stat-icon">◉</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{data.total_orders}</div>
          <div className="stat-icon">◎</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Low Stock</div>
          <div className="stat-value" style={{ color: data.low_stock_products.length > 0 ? 'var(--warning)' : 'var(--success)' }}>
            {data.low_stock_products.length}
          </div>
          <div className="stat-icon">⚠</div>
        </div>
      </div>

      {data.low_stock_products.length > 0 && (
        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'var(--warning)' }}>⚠</span> Low Stock Alert
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th><th>SKU</th><th>Qty Left</th><th>Price</th>
                </tr>
              </thead>
              <tbody>
                {data.low_stock_products.map(p => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td><span className="sku-tag">{p.sku}</span></td>
                    <td><span className={`badge ${p.quantity === 0 ? 'badge-danger' : 'badge-warning'}`}>{p.quantity}</span></td>
                    <td>${p.price.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 12 }}>
            <Link to="/products" className="link text-sm">Manage products →</Link>
          </div>
        </div>
      )}
    </div>
  );
}
