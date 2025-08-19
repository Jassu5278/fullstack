import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import './OwnerOrders.css';

const OrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      console.log('Fetching order details for orderId:', orderId);
      const response = await axios.get(`/api/orders/${orderId}/details`);
      console.log('Order details response:', response.data);
      console.log('Items array:', response.data.items);
      console.log('Items count:', response.data.items?.length);
      
      // Enhanced debugging
      if (!response.data.items || response.data.items.length === 0) {
        console.warn('No items found for order:', orderId);
        console.warn('Full order data:', response.data);
      }
      
      setOrder(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching order details:', err);
      setError(err.response?.data?.message || 'Failed to fetch order details');
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      PLACED: '#ff9800',
      PENDING: '#2196f3',
      PREPARING: '#9c27b0',
      SERVED: '#4caf50',
      DELIVERED: '#8bc34a',
      CANCELLED: '#f44336'
    };
    return colors[status] || '#757575';
  };

  const getStatusBadge = (status) => {
    return (
      <span 
        className="status-badge" 
        style={{ backgroundColor: getStatusColor(status) }}
      >
        {status}
      </span>
    );
  };

  if (loading) return <div className="loading">Loading order details...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="order-details">
      <div className="order-details-header">
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>
          ← Back to Orders
        </button>
        <h1>Order #{orderId} Details</h1>
      </div>

      {order && (
        <div className="order-details-content">
          <div className="order-info-card">
            <h3>Order Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <strong>Order ID:</strong> #{order.id}
              </div>
              <div className="info-item">
                <strong>Customer:</strong> {order.customerUsername || 'N/A'}
              </div>
              <div className="info-item">
                <strong>Waiter:</strong> {order.waiterUsername || 'N/A'}
              </div>
              <div className="info-item">
                <strong>Status:</strong> {getStatusBadge(order.status)}
              </div>
              <div className="info-item">
                <strong>Type:</strong> {order.type}
              </div>
              {order.tableNumber && (
                <div className="info-item">
                  <strong>Table:</strong> #{order.tableNumber}
                </div>
              )}
              <div className="info-item">
                <strong>Date:</strong> {new Date(order.createdAt).toLocaleString()}
              </div>
              <div className="info-item">
                <strong>Total Amount:</strong> ${order.total.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="order-items-card">
            <h3>Order Items</h3>
            {order.items && order.items.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="item-info">
                          {item.imageUrl && (
                            <img 
                              src={item.imageUrl} 
                              alt={item.itemName} 
                              className="item-image"
                              style={{ width: '50px', height: '50px', objectFit: 'cover', marginRight: '10px' }}
                            />
                          )}
                          {item.itemName}
                        </div>
                      </td>
                      <td>{item.category}</td>
                      <td>{item.quantity}</td>
                      <td>${item.itemPrice.toFixed(2)}</td>
                      <td>${item.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'right', fontWeight: 'bold' }}>
                      Total:
                    </td>
                    <td style={{ fontWeight: 'bold' }}>${order.total.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            ) : (
              <div className="no-items-message">
                <p>No items found in this order.</p>
                <p className="text-muted">
                  This might be due to:
                  <ul>
                    <li>The order was created without items</li>
                    <li>Items were removed from the order</li>
                    <li>Data synchronization issue</li>
                  </ul>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;
