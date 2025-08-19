import React, { useEffect, useState } from 'react';
import { createStompClient } from '../utils/websocket';
import api from '../api/axios';

export default function OwnerDashboard(){
  const [orders,setOrders]=useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);

  useEffect(()=>{
    let client;
    api.get('/api/orders').then(r=>{
      const liveOrders = r.data.filter(order => !['DELIVERED', 'CANCELLED'].includes(order.status));
      setOrders(liveOrders);
    });
    client = createStompClient(() => {
      client.subscribe('/topic/owner/orders', (msg)=>{
        const upd = JSON.parse(msg.body);
        setOrders(prev=>{
          const i = prev.findIndex(o=>o.id===upd.id);
          if (i>=0) { 
            const copy=[...prev]; 
            copy[i]=upd; 
            return ['DELIVERED', 'CANCELLED'].includes(upd.status) ? copy.filter(o => o.id !== upd.id) : copy;
          }
          return ['DELIVERED', 'CANCELLED'].includes(upd.status) ? prev : [upd, ...prev];
        });
      });
    });
    return ()=> client && client.deactivate();
  },[]);

  useEffect(() => {
    if (selectedOrder) {
      api.get(`/api/orders/${selectedOrder}/details`).then(r=>setOrderDetails(r.data));
    }
  }, [selectedOrder]);

  const handleOrderClick = (orderId) => {
    setSelectedOrder(orderId === selectedOrder ? null : orderId);
  };

  return (
    <>
      <h3>Owner Dashboard</h3>
      <p>Live orders appear here. Click on an order ID to view details.</p>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>ID</th>
            <th>Type</th>
            <th>Status</th>
            <th>Table</th>
            <th>Waiter</th>
            <th>Total</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(o=>(
            <React.Fragment key={o.id}>
              <tr>
                <td>
                  <button 
                    className="btn btn-link" 
                    onClick={() => handleOrderClick(o.id)}
                  >
                    {o.id}
                  </button>
                </td>
                <td>{o.type}</td>
                <td>{o.status}</td>
                <td>{o.tableNumber ?? '-'}</td>
                <td>{o.waiterUsername ?? '-'}</td>
                <td>${o.total.toFixed(2)}</td>
                <td>
                  <button 
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => handleOrderClick(o.id)}
                  >
                    {selectedOrder === o.id ? 'Hide' : 'View'} Details
                  </button>
                </td>
              </tr>
              {selectedOrder === o.id && orderDetails && (
                <tr>
                  <td colSpan="7">
                    <div className="card p-3">
                      <h5>Order #{orderDetails.id} - Items</h5>
                      <div className="row">
                        {orderDetails.items.map(item => (
                          <div className="col-md-6 mb-3" key={item.id}>
                            <div className="card">
                              <div className="row g-0">
                                <div className="col-md-4">
                                  {item.imageUrl ? (
                                    <img 
                                      src={item.imageUrl} 
                                      alt={item.itemName}
                                      className="img-fluid rounded-start"
                                      style={{height: '100px', objectFit: 'cover'}}
                                      onError={(e) => {
                                        e.target.src = 'https://via.placeholder.com/100x100?text=No+Image';
                                      }}
                                    />
                                  ) : (
                                    <div className="bg-light d-flex align-items-center justify-content-center" 
                                         style={{height: '100px'}}>
                                      <small>No Image</small>
                                    </div>
                                  )}
                                </div>
                                <div className="col-md-8">
                                  <div className="card-body py-2">
                                    <h6 className="card-title mb-1">{item.itemName}</h6>
                                    <p className="card-text mb-1">
                                      <small className="text-muted">{item.category}</small>
                                    </p>
                                    <p className="card-text mb-1">
                                      <strong>Qty: {item.quantity}</strong> × ₹{item.itemPrice.toFixed(2)}
                                    </p>
                                    <p className="card-text mb-0">
                                      <strong>${item.subtotal.toFixed(2)}</strong>
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </>
  );
}
