import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Receipt, PieChart, LogOut } from 'lucide-react';

const Navbar = () => {
  const { logout, user } = useContext(AuthContext);
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        FinTrack
      </Link>
      
      <div className="nav-links">
        <Link to="/" className={`nav-link ${isActive('/')}`}>
          <LayoutDashboard size={20} />
          Dashboard
        </Link>
        <Link to="/transactions" className={`nav-link ${isActive('/transactions')}`}>
          <Receipt size={20} />
          Transactions
        </Link>
        <Link to="/budgets" className={`nav-link ${isActive('/budgets')}`}>
          <PieChart size={20} />
          Budgets
        </Link>
        
        <button onClick={logout} className="nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <LogOut size={20} />
          Logout ({user?.name})
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
