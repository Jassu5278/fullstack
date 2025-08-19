import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Register(){
  const [username,setUsername]=useState('');
  const [password,setPassword]=useState('');
  const [role,setRole]=useState('CUSTOMER');
  const [msg,setMsg]=useState('');
  const { register } = useAuth();

  const submit = async (e)=>{
    e.preventDefault();
    await register(username,password,role);
    setMsg('Registered! Now login.');
  };
  return (
    <div className="row justify-content-center">
      <div className="col-md-4">
        <h3>Register</h3>
        {msg && <div className="alert alert-success">{msg}</div>}
        <form onSubmit={submit}>
          <div className="mb-2"><label>Username</label>
            <input className="form-control" value={username} onChange={e=>setUsername(e.target.value)} />
          </div>
          <div className="mb-2"><label>Password</label>
            <input type="password" className="form-control" value={password} onChange={e=>setPassword(e.target.value)} />
          </div>
          <div className="mb-2"><label>Role</label>
            <select className="form-select" value={role} onChange={e=>setRole(e.target.value)}>
              <option value="CUSTOMER">Customer</option>
              <option value="WAITER">Waiter</option>
              <option value="OWNER">Owner</option>
            </select>
          </div>
          <button className="btn btn-success w-100">Register</button>
        </form>
      </div>
    </div>
  );
}
