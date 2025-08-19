import React, { useState } from 'react';
import api from '../api/axios';

export default function OrderStatusModal({ order, onClose, onStatusUpdate }) {
  const [status, setStatus] = useState(order?.status || 'PLACED');
  const [loading, setLoading] = useState(false);

  // Define the actual OrderStatus enum values
  const ORDER_STATUS = {
    PLACED: 'PLACED',
    PENDING: 'PENDING',
    PREPARING: 'PREPARING',
    READY: 'READY',
    SERVED: 'SERVED',
    DELIVERED: 'DELIVERED',
    CANCELLED: 'CANCELLED'
  };

  const handleStatusUpdate = async () => {
    try {
      setLoading(true);
      await api.patch(`/api/orders/${order.id}/status`, { status });
      onStatusUpdate(order.id, status);
      onClose();
    } catch (error) {
      console.error('Error updating status:', error);
      alert(error.response?.data?.message || 'Failed to update order status');
    } finally {
      setLoading(false);
    }
  };

  // Define valid status transitions based on current status
  const getValidStatusOptions = (currentStatus) => {
    const transitions = {
      [ORDER_STATUS.PLACED]: [ORDER_STATUS.PENDING, ORDER_STATUS.PREPARING, ORDER_STATUS.READY, ORDER_STATUS.SERVED, ORDER_STATUS.CANCELLED],
      [ORDER_STATUS.PENDING]: [ORDER_STATUS.PREPARING, ORDER_STATUS.READY, ORDER_STATUS.SERVED, ORDER_STATUS.CANCELLED],
      [ORDER_STATUS.PREPARING]: [ORDER_STATUS.READY, ORDER_STATUS.SERVED],
      [ORDER_STATUS.READY]: [ORDER_STATUS.SERVED],
      [ORDER_STATUS.SERVED]: [], // Waiter cannot transition further
      [ORDER_STATUS.DELIVERED]: [], // No further transitions
      [ORDER_STATUS.CANCELLED]: [] // No further transitions
    };
    
    return transitions[currentStatus] || [];
  };

  const validStatusOptions = getValidStatusOptions(order?.status);

  // Get display-friendly status names
  const getStatusDisplayName = (status) => {
    const displayNames = {
      [ORDER_STATUS.PLACED]: 'Placed',
      [ORDER_STATUS.PENDING]: 'Pending',
      [ORDER_STATUS.PREPARING]: 'Preparing',
      [ORDER_STATUS.READY]: 'Ready',
      [ORDER_STATUS.SERVED]: 'Served',
      [ORDER_STATUS.DELIVERED]: 'Delivered',
      [ORDER_STATUS.CANCELLED]: 'Cancelled'
    };
    return displayNames[status] || status;
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Update Order #{order?.id} Status</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="mb-3">
              <label className="form-label">Current Status: <strong>{getStatusDisplayName(order?.status)}</strong></label>
              <select 
                className="form-select" 
                value={status} 
                onChange={(e) => setStatus(e.target.value)}
                disabled={validStatusOptions.length === 0}
              >
                {validStatusOptions.length > 0 ? (
                  validStatusOptions.map(opt => (
                    <option key={opt} value={opt}>{getStatusDisplayName(opt)}</option>
                  ))
                ) : (
                  <option value="">No further status changes allowed</option>
                )}
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button 
              type="button" 
              className="btn btn-primary" 
              onClick={handleStatusUpdate}
              disabled={loading || validStatusOptions.length === 0}
            >
              {loading ? 'Updating...' : 'Update Status'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
