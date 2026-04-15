import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Settings, Trash2 } from 'lucide-react';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState('');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

  const fetchBudgets = async () => {
    try {
      const res = await api.get('/budget');
      setBudgets(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/budget', { category, limit: Number(limit), month });
      setCategory('');
      setLimit('');
      fetchBudgets();
    } catch (err) {
      console.error('Failed to set budget');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/budget/${id}`);
      fetchBudgets();
    } catch (err) {
      console.error('Failed to delete budget');
    }
  };

  return (
    <div className="grid">
      <div className="glass-panel" style={{ height: 'fit-content' }}>
        <h3 className="mb-4">Set Budget</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Category</label>
            <input type="text" className="form-input" value={category} onChange={(e) => setCategory(e.target.value)} required placeholder="e.g. Food, Utilities" />
          </div>
          <div className="form-group">
            <label className="form-label">Budget Limit</label>
            <input type="number" step="0.01" className="form-input" value={limit} onChange={(e) => setLimit(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Month</label>
            <input type="month" className="form-input" value={month} onChange={(e) => setMonth(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <Settings size={18} /> Save Budget
          </button>
        </form>
      </div>

      <div className="glass-panel">
        <h3 className="mb-4">Your Budgets</h3>
        {loading ? (
          <div>Loading budgets...</div>
        ) : budgets.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {budgets.map(b => (
              <div key={b._id} className="flex-between" style={{ padding: '1rem', background: 'rgba(15,23,42,0.4)', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{b.category}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{b.month}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className="text-primary" style={{ fontWeight: '700', fontSize: '1.25rem' }}>
                    ${b.limit.toFixed(2)}
                  </div>
                  <button className="btn btn-danger" style={{ padding: '0.5rem' }} onClick={() => handleDelete(b._id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted">No budgets configured.</p>
        )}
      </div>
    </div>
  );
};

export default Budgets;
