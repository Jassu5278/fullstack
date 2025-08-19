import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './NavBar.css';

export default function NavBar() {
  const { auth, logout } = useAuth();
  const isAuthed = !!auth.token;
  const role = auth.role;
  const username = auth.user;
  return (
    <nav className="navbar navbar-expand navbar-dark bg-dark px-3">
      <Link className="navbar-brand" to="/">Restaurant</Link>
      {isAuthed && (
        <ul className="navbar-nav me-auto">
          {role === 'OWNER' && (
            <>
              <li className="nav-item"><Link className="nav-link" to="/owner-dashboard">Dashboard</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/owner-menu">Menu</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/owner-tables">Tables</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/owner-orders">Orders</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/owner-reports">Reports</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/owner-track-orders">Track Orders</Link></li>
            </>
          )}
          {role === 'WAITER' && (
            <>
              <li className="nav-item"><Link className="nav-link" to="/waiter-dashboard">Dashboard</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/waiter-orders">My Orders</Link></li>
            </>
          )}
          {role === 'CUSTOMER' && (
            <>
              <li className="nav-item"><Link className="nav-link" to="/menu">Menu</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/track-order">Track Order</Link></li>
            </>
          )}
        </ul>
      )}
      <ul className="navbar-nav ms-auto">
        {!isAuthed ? (
          <>
            <li className="nav-item"><Link className="nav-link" to="/login">Login</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/register">Register</Link></li>
          </>
        ) : (
          <>
            <span className="navbar-text me-3">{username} ({role})</span>
            <button className="btn btn-sm btn-outline-light" onClick={logout}>Logout</button>
          </>
        )}
      </ul>
    </nav>
  );
}
