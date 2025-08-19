import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Login.css';

export default function Login(){
  const [username,setUsername]=useState('');
  const [password,setPassword]=useState('');
  const [err,setErr]=useState('');
  const { login } = useAuth();
  const nav = useNavigate();

  const submit = async (e)=>{
    e.preventDefault();
    try {
      await login(username,password);
      
      // After login, check the role from auth context
      const role = localStorage.getItem('role');
      if (role === 'WAITER') {
        nav('/waiter-dashboard');
      } else if (role === 'OWNER') {
        nav('/owner-dashboard');
      } else if (role === 'CUSTOMER') {
        nav('/menu');
      } else {
        nav('/');
      }
    } catch (e) { 
      setErr('Invalid credentials'); 
    }
  };
  return (
    <div className="row justify-content-center">
      <div className="col-md-4">
        <h3>Login</h3>
        {err && <div className="alert alert-danger">{err}</div>}
        <form onSubmit={submit}>
          <div className="mb-2">
            <label>Username</label>
            <input className="form-control" value={username} onChange={e=>setUsername(e.target.value)} />
          </div>
          <div className="mb-2">
            <label>Password</label>
            <input type="password" className="form-control" value={password} onChange={e=>setPassword(e.target.value)} />
          </div>
          <button className="btn btn-primary w-100">Login</button>
        </form>
      </div>
    </div>
  );
}
