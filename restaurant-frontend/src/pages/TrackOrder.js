import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import './TrackOrder.css';

export default function TrackOrder() {
  const [ongoingOrders, setOngoingOrders] = useState([]);
  const [pastOrders, setPastOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [orderId, setOrderId] = useState(null);
  const [order, setOrder] = useState(null);
  const [allOrders, setAllOrders] = useState([]);

  // Fetch orders based on user role
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        
        // Use customer-specific endpoint for all users
        const response = await api.get('/api/customer/orders', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const allOrders = response.data || [];
        
        // Filter ongoing and past orders
        const ongoing = allOrders.filter(order => 
          !['DELIVERED', 'CANCELLED'].includes(order.status)
        );
        const past = allOrders.filter(order => 
          ['DELIVERED', 'CANCELLED'].includes(order.status)
        );

        setOngoingOrders(ongoing);
        setPastOrders(past);
        setAllOrders(allOrders);
        
        setError(null);
      } catch (err) {
        console.error('Error fetching orders:', err);
        if (err.response?.status === 401) {
          setError('Authentication required. Please login to view your orders.');
        } else if (err.response?.status === 403) {
          setError('Access denied. Please login with your customer account.');
        } else {
          setError(`Failed to load orders: ${err.response?.data?.message || 'Server error'}`);
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrders();
  }, []);

  const handleOrderSelect = async (selectedOrderId) => {
    setOrderId(selectedOrderId);
    try {
      const token = localStorage.getItem('token');
      const response = await api.get(`/api/customer/orders/${selectedOrderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setOrder(response.data);
    } catch (err) {
      console.error('Error fetching order details:', err);
      setError('Failed to load order details');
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

  const renderOrderList = (ordersToRender, title) => (
    <div className="col-md-4">
      <h5>{title}</h5>
      {ordersToRender.length === 0 ? (
        <p>No {title.toLowerCase()} found.</p>
      ) : (
        <div className="list-group">
          {ordersToRender.map(order => (
            <button
              key={order.id}
              className={`list-group-item list-group-item-action ${orderId === order.id ? 'active' : ''}`}
              onClick={() => handleOrderSelect(order.id)}
            >
              <div className="d-flex w-100 justify-content-between">
                <h6 className="mb-1">Order #{order.id}</h6>
                <small>{order.status}</small>
              </div>
              <p className="mb-1">${order.total?.toFixed(2) || '0.00'}</p>
              <small>{new Date(order.createdAt).toLocaleString()}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      <h3>Track Your Orders</h3>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      {loading ? (
        <div>Loading your orders...</div>
      ) : (
        <div className="row">
          {renderOrderList(ongoingOrders, 'Ongoing Orders')}
          {renderOrderList(pastOrders, 'Past Orders')}
          
          <div className="col-md-8">
            <h5>Order Details</h5>
            {order ? (
              <div className="card p-3">
                <h5>Order #{order.id}</h5>
                <p><strong>Status:</strong> 
                  <span style={{ color: getStatusColor(order.status) }}>{order.status}</span>
                </p>
                <p><strong>Type:</strong> {order.type}</p>
                <p><strong>Total:</strong> ${order.total?.toFixed(2) || '0.00'}</p>
                <p><strong>Items:</strong></p>
                <div className="order-items">
                  {order.items?.map(item => (
                    <div key={item.id} className="order-item-card mb-3 p-3 border rounded">
                      <div className="row align-items-center">
                        <div className="col-md-2">
                          {item.imageUrl && (
                            <img 
                              src={item.imageUrl} 
                              alt={item.itemName}
                              className="img-fluid rounded"
                              style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                              onError={(e) => {
                                e.target.src = '/placeholder-food.jpg';
                              }}
                            />
                          )}
                        </div>
                        <div className="col-md-10">
                          <h6 className="mb-1">{item.itemName}</h6>
                          <p className="mb-1 text-muted">{item.category}</p>
                          <div className="d-flex justify-content-between align-items-center">
                            <span>Quantity: {item.quantity}</span>
                            <span>${item.itemPrice?.toFixed(2)} each</span>
                          </div>
                          <div className="text-end">
                            <strong>Subtotal: ${item.subtotal?.toFixed(2)}</strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <p><strong>Table:</strong> {order.tableNumber ?? 'Takeaway'}</p>
                <p><strong>Created:</strong> {new Date(order.createdAt).toLocaleString()}</p>
              </div>
            ) : (
              <p>Select an order from your list to track its progress.</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
