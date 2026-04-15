import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [txnRes, budgetRes] = await Promise.all([
          api.get('/transactions'),
          api.get('/budget')
        ]);
        setTransactions(txnRes.data);
        setBudgets(budgetRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="text-center mt-4">Loading dashboard...</div>;

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;

  // Process data for charts
  const expenseByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
    
  const pieData = Object.keys(expenseByCategory).map(key => ({
    name: key,
    value: expenseByCategory[key]
  }));

  const budgetData = budgets.map(b => {
    const spent = transactions
      .filter(t => t.type === 'expense' && t.category === b.category)
      .reduce((acc, t) => acc + t.amount, 0);
    return {
      category: b.category,
      limit: b.limit,
      spent: spent
    };
  });

  return (
    <div>
      <h2 className="mb-4">Financial Overview</h2>
      
      <div className="grid mb-4">
        <div className="glass-panel metric-card">
          <span className="metric-title">Total Balance</span>
          <span className={`metric-value ${balance >= 0 ? 'text-success' : 'text-danger'}`}>
            ${balance.toFixed(2)}
          </span>
        </div>
        <div className="glass-panel metric-card">
          <span className="metric-title">Total Income</span>
          <span className="metric-value text-success">${totalIncome.toFixed(2)}</span>
        </div>
        <div className="glass-panel metric-card">
          <span className="metric-title">Total Expenses</span>
          <span className="metric-value text-danger">${totalExpense.toFixed(2)}</span>
        </div>
      </div>

      <div className="grid">
        <div className="glass-panel" style={{ height: '400px' }}>
          <h3 className="mb-4">Expenses by Category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted">No expenses recorded yet.</p>
          )}
        </div>

        <div className="glass-panel" style={{ height: '400px' }}>
          <h3 className="mb-4">Budget Progress</h3>
          {budgetData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="category" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip formatter={(value) => `$${value}`} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
                <Legend />
                <Bar dataKey="limit" fill="#3b82f6" name="Budget Limit" />
                <Bar dataKey="spent" fill="#ef4444" name="Amount Spent" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted">No budgets configured yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
