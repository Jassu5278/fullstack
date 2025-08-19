import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function OwnerTables(){
  const [tables,setTables]=useState([]);
  const [num,setNum]=useState('');

  const load=()=> api.get('/api/tables').then(r=>setTables(r.data));
  useEffect(()=>{ load(); },[]);

  const add=async(e)=>{ e.preventDefault(); await api.post(`/api/tables/${Number(num)}`); setNum(''); load(); };
  const toggle=async(t)=>{ await api.patch(`/api/tables/${t.tableNumber}/availability?available=${!t.available}`); load(); };

  return (
    <>
      <h3>Tables</h3>
      <form className="d-flex gap-2 mb-3" onSubmit={add}>
        <input className="form-control w-auto" placeholder="Table #" value={num} onChange={e=>setNum(e.target.value)}/>
        <button className="btn btn-primary">Add</button>
      </form>
      <div className="row g-3">
        {tables.map(t=>(
          <div className="col-md-3" key={t.id}>
            <div className={`card ${t.available?'border-success':'border-warning'}`}>
              <div className="card-body">
                <h5>Table {t.tableNumber}</h5>
                <p>Status: {t.available? 'Available':'Occupied'}</p>
                <button className="btn btn-sm btn-outline-secondary" onClick={()=>toggle(t)}>Toggle</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
