import React from 'react';
import './Modal-enhanced.css';

const OrderDetailsModal = ({ order, onClose }) => {
  if (!order) return null;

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

  const getStatusBadge = (status) => (
    <span 
      className="status-badge" 
      style={{ backgroundColor: getStatusColor(status), color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}
    >
      {status}
    </span>
  );

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Order #{order.id} Details</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="order-details-content">
              <div className="order-info-card mb-4">
                <h5>Order Information</h5>
                <div className="row">
                  <div className="col-md-6">
                    <p><strong>Order ID:</strong> #{order.id}</p>
                    <p><strong>Customer:</strong> {order.customerUsername || 'N/A'}</p>
                    <p><strong>Waiter:</strong> {order.waiterUsername || 'N/A'}</p>
                    <p><strong>Status:</strong> {getStatusBadge(order.status)}</p>
                  </div>
                  <div className="col-md-6">
                    <p><strong>Type:</strong> {order.type}</p>
                    {order.tableNumber && <p><strong>Table:</strong> #{order.tableNumber}</p>}
                    <p><strong>Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
                    <p><strong>Total:</strong> ${order.total?.toFixed(2) || '0.00'}</p>
                  </div>
                </div>
              </div>

              <div className="order-items-card">
                <h5>Order Items</h5>
                {order.items && order.items.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-striped">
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
                              <div className="d-flex align-items-center">
                                {item.imageUrl && (
                                  <img 
                                    src={item.imageUrl} 
                                    alt={item.itemName} 
                                    className="me-2"
                                    style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }}
                                  />
                                )}
                                {item.itemName}
                              </div>
                            </td>
                            <td>{item.category}</td>
                            <td>{item.quantity}</td>
                            <td>${item.itemPrice?.toFixed(2) || '0.00'}</td>
                            <td>${item.subtotal?.toFixed(2) || '0.00'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p>No items found in this order.</p>
                )}
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsModal;
