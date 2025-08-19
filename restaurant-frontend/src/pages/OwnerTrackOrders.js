import React, { useEffect, useState } from 'react';
import { createStompClient } from '../utils/websocket';
import api from '../api/axios';
import './TrackOrder.css';

export default function OwnerTrackOrders(){
  const [ongoingOrders, setOngoingOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);

  // Fetch all ongoing orders for owner
  useEffect(() => {
    const fetchOngoingOrders = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await api.get('/api/orders/all', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        // Filter ongoing orders (exclude delivered/cancelled)
        const ongoing = response.data.filter(order => 
          !['DELIVERED', 'CANCELLED'].includes(order.status)
        );
        setOngoingOrders(ongoing);
        setError(null);
      } catch (err) {
        console.error('Error fetching ongoing orders:', err);
        if (err.response?.status === 401) {
          setError('Authentication required. Please login again.');
        } else if (err.response?.status === 403) {
          setError('Access denied. Please ensure you have owner permissions.');
        } else {
          setError(`Failed to load orders: ${err.response?.data?.message || 'Server error'}`);
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchOngoingOrders();
  }, []);

  // Set up WebSocket for real-time updates
  useEffect(() => {
    let client;
    client = createStompClient(() => {
      client.subscribe('/topic/owner/orders', (msg) => {
        const updatedOrder = JSON.parse(msg.body);
        setOngoingOrders(prev => {
          const filtered = prev.filter(order => 
            !['DELIVERED', 'CANCELLED'].includes(updatedOrder.status)
          );
          
          const existingIndex = filtered.findIndex(o => o.id === updatedOrder.id);
          if (existingIndex >= 0) {
            const updated = [...filtered];
            updated[existingIndex] = updatedOrder;
            return updated.filter(order => 
              !['DELIVERED', 'CANCELLED'].includes(order.status)
            );
          }
          
          return !['DELIVERED', 'CANCELLED'].includes(updatedOrder.status) 
            ? [updatedOrder, ...filtered] 
            : filtered;
        });
      });
    });
    
    return () => client && client.deactivate();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await api.patch(`/api/orders/${orderId}/status`, 
        { status: newStatus },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      // Refresh orders list
      const response = await api.get('/api/orders/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const ongoing = response.data.filter(order => 
        !['DELIVERED', 'CANCELLED'].includes(order.status)
      );
      setOngoingOrders(ongoing);
      
      alert('Order status updated successfully!');
    } catch (err) {
      console.error('Error updating order status:', err);
      const errorMessage = err.response?.data?.message || 'Failed to connect to server.';
      alert(`Failed to update order status: ${errorMessage}`);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      PLACED: '#ff9800',
      PENDING: '#2196f3',
      PREPARING: '#9c27b0',
      READY: '#4caf50',
      SERVED: '#4caf50',
      DELIVERED: '#2e7d32',
      CANCELLED: '#f44336'
    };
    return colors[status] || '#757575';
  };

  const getNextStatusOptions = (currentStatus) => {
    const statusFlow = {
      PLACED: ['PENDING', 'PREPARING', 'CANCELLED'],
      PENDING: ['PREPARING', 'READY', 'CANCELLED'],
      PREPARING: ['READY', 'SERVED', 'CANCELLED'],
      READY: ['SERVED', 'DELIVERED', 'CANCELLED'],
      SERVED: ['DELIVERED', 'CANCELLED'],
      DELIVERED: [],
      CANCELLED: []
    };
    return statusFlow[currentStatus] || [];
  };

  const fetchOrderDetails = async (orderId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await api.get(`/api/orders/${orderId}/details`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setOrderDetails(response.data);
      setSelectedOrder(orderId);
    } catch (err) {
      console.error('Error fetching order details:', err);
      alert('Failed to load order details');
    }
  };

  return (
    <>
      <h3>Owner Track Orders</h3>
      <p className="text-muted">Manage all ongoing orders across the restaurant</p>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      {loading && <div className="text-center">Loading ongoing orders...</div>}
      
      <div className="owner-dashboard">
        <h4>All Ongoing Orders ({ongoingOrders.length})</h4>
        {ongoingOrders.length === 0 ? (
          <div className="alert alert-info">No ongoing orders found. All orders are either delivered or cancelled.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped table-hover">
              <thead className="table-dark">
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Waiter</th>
                  <th>Type</th>
                  <th>Table</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Items</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {ongoingOrders.map(order => (
                  <tr key={order.id}>
                    <td>
                      <button 
                        className="btn btn-link"
                        onClick={() => fetchOrderDetails(order.id)}
                      >
                        #{order.id}
                      </button>
                    </td>
                    <td>{order.customerUsername || 'Guest'}</td>
                    <td>{order.waiterUsername || 'Unassigned'}</td>
                    <td>{order.type}</td>
                    <td>{order.tableNumber || '-'}</td>
                    <td>
                      <span 
                        className="badge" 
                        style={{ backgroundColor: getStatusColor(order.status) }}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>${order.total?.toFixed(2) || '0.00'}</td>
                    <td>{order.items?.length || 0}</td>
                    <td>
                      <select 
                        className="form-select form-select-sm"
                        value={order.status}
                        onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                        title="Update order status"
                      >
                        <option value={order.status}>{order.status}</option>
                        {getNextStatusOptions(order.status).map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedOrder && orderDetails && (
          <div className="modal show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
            <div className="modal-dialog modal-lg">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Order #{orderDetails.id} Details</h5>
                  <button type="button" className="btn-close" onClick={() => setSelectedOrder(null)}></button>
                </div>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6">
                      <h6>Order Information</h6>
                      <p><strong>Customer:</strong> {orderDetails.customerUsername || 'Guest'}</p>
                      <p><strong>Waiter:</strong> {orderDetails.waiterUsername || 'Unassigned'}</p>
                      <p><strong>Type:</strong> {orderDetails.type}</p>
                      <p><strong>Table:</strong> {orderDetails.tableNumber || '-'}</p>
                      <p><strong>Status:</strong> 
                        <span className="badge ms-2" style={{backgroundColor: getStatusColor(orderDetails.status)}}>
                          {orderDetails.status}
                        </span>
                      </p>
                      <p><strong>Total:</strong> ${orderDetails.total?.toFixed(2) || '0.00'}</p>
                    </div>
                    <div className="col-md-6">
                      <h6>Items ({orderDetails.items?.length || 0})</h6>
                      <div className="list-group">
                        {orderDetails.items?.map(item => (
                          <div key={item.id} className="list-group-item">
                            <div className="d-flex justify-content-between">
                              <span>{item.itemName}</span>
                              <span>₹{item.subtotal?.toFixed(2)}</span>
                            </div>
                            <small className="text-muted">
                              {item.quantity} × ${item.itemPrice?.toFixed(2)}
                            </small>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setSelectedOrder(null)}>Close</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
