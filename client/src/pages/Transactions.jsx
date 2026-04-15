import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Trash2 } from 'lucide-react';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/transactions');
      setTransactions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions', { amount: Number(amount), type, category, description, date });
      setAmount('');
      setCategory('');
      setDescription('');
      fetchTransactions();
    } catch (err) {
      console.error('Failed to add transaction');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
      fetchTransactions();
    } catch (err) {
      console.error('Failed to delete transaction');
    }
  };

  return (
    <div className="grid">
      <div className="glass-panel" style={{ height: 'fit-content' }}>
        <h3 className="mb-4">Add Transaction</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-input" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Amount</label>
            <input type="number" step="0.01" className="form-input" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <input type="text" className="form-input" value={category} onChange={(e) => setCategory(e.target.value)} required placeholder="e.g. Food, Salary, Rent" />
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input type="date" className="form-input" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description (Optional)</label>
            <input type="text" className="form-input" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <Plus size={18} /> Add Transaction
          </button>
        </form>
      </div>

      <div className="glass-panel">
        <h3 className="mb-4">Recent Transactions</h3>
        {loading ? (
          <div>Loading transactions...</div>
        ) : transactions.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {transactions.map(txn => (
              <div key={txn._id} className="flex-between" style={{ padding: '1rem', background: 'rgba(15,23,42,0.4)', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div>
                  <div style={{ fontWeight: '600' }}>{txn.category}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {new Date(txn.date).toLocaleDateString()} {txn.description && `- ${txn.description}`}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className={txn.type === 'income' ? 'text-success' : 'text-danger'} style={{ fontWeight: '700', fontSize: '1.1rem' }}>
                    {txn.type === 'income' ? '+' : '-'}${txn.amount.toFixed(2)}
                  </div>
                  <button className="btn btn-danger" style={{ padding: '0.5rem' }} onClick={() => handleDelete(txn._id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted">No transactions found.</p>
        )}
      </div>
    </div>
  );
};

export default Transactions;
