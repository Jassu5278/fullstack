import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

export default function OwnerReports(){
  const [from,setFrom]=useState('2025-08-01');
  const [to,setTo]=useState('2025-08-31');
  const [data,setData]=useState(null);

  const load=()=> api.get(`/api/reports/revenue?from=${from}&to=${to}`).then(r=>setData(r.data));
  useEffect(()=>{ load(); /* eslint-disable */ },[]);

  const catData = data ? Object.entries(data.byCategory||{}).map(([name, value])=>({name, value})) : [];
  const statusData = data ? Object.entries(data.ordersByStatus||{}).map(([name, value])=>({name, value})) : [];

  return (
    <>
      <h3>Reports</h3>
      <div className="d-flex gap-2 mb-3">
        <input type="date" className="form-control w-auto" value={from} onChange={e=>setFrom(e.target.value)} />
        <input type="date" className="form-control w-auto" value={to} onChange={e=>setTo(e.target.value)} />
        <button className="btn btn-primary" onClick={load}>Load</button>
      </div>

      {data && (
        <>
          <div className="alert alert-info">Total Revenue: <b>₹{data.revenue.toFixed(2)}</b> ({data.from} to {data.to})</div>

          <div className="row">
            <div className="col-md-6 mb-4">
              <div className="card p-3">
                <h5>Revenue by Category</h5>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={catData} dataKey="value" nameKey="name" label/>
                    {catData.map((_,i)=> <Cell key={i} />)}
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="col-md-6 mb-4">
              <div className="card p-3">
                <h5>Orders by Status</h5>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={statusData}>
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false}/>
                    <Tooltip />
                    <Line type="monotone" dataKey="value" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
