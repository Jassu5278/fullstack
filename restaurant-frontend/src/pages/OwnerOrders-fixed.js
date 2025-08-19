import React, { useState, useEffect, useCallback } from 'react';
import axios from '../api/axios';
import './OwnerOrders.css';
import OrderDetailsModal from '../components/OrderDetailsModal';
import OrderStatusModal from '../components/OrderStatusModal';

const OwnerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [ongoingOrders, setOngoingOrders] = useState([]);
  const [pastOrders, setPastOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAllOrders();
  }, []);

  const fetchAllOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.get('/api/orders/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const allOrders = response.data || [];
      setOrders(allOrders);
      
      // Separate ongoing and past orders
      const ongoing = allOrders.filter(order => 
        !['DELIVERED', 'CANCELLED'].includes(order.status)
      );
      const past = allOrders.filter(order => 
        ['DELIVERED', 'CANCELLED'].includes(order.status)
      );
      
      setOngoingOrders(ongoing);
      setPastOrders(past);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAllOrders();
  };

  const handleStatusUpdate = (orderId, newStatus) => {
    // Update the order in all relevant arrays
    const updateOrderStatus = (prevOrders) =>
      prevOrders.map(order =>
        order.id === orderId ? { ...order, status: newStatus } : order
      );

    setOrders(updateOrderStatus);
    setOngoingOrders(updateOrderStatus);
    setPastOrders(updateOrderStatus);

    // Re-categorize orders based on new status
    const allOrders = orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    
    const ongoing = allOrders.filter(order => 
      !['DELIVERED', 'CANCELLED'].includes(order.status)
    );
    const past = allOrders.filter(order => 
      ['DELIVERED', 'CANCELLED'].includes(order.status)
    );
    
    setOngoingOrders(ongoing);
    setPastOrders(past);
  };

  const filteredOrders = (ordersList) => {
    let filtered = ordersList;
    
    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(order => order.status === filterStatus);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(order => 
        order.id.toString().includes(searchTerm) ||
        (order.customerUsername && order.customerUsername.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (order.waiterUsername && order.waiterUsername.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    return filtered;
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
        style={{ backgroundColor: getStatusColor(status), color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}
      >
        {status}
      </span>
    );
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowDetailsModal(true);
  };

  const handleUpdateStatus = (order) => {
    setSelectedOrder(order);
    setShowStatusModal(true);
  };

  const handleCloseDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedOrder(null);
  };

  const handleCloseStatusModal = () => {
    setShowStatusModal(false);
    setSelectedOrder(null);
  };

  const renderOrdersTable = (ordersList, title) => {
    const filtered = filteredOrders(ordersList);
    
    return (
      <div className="orders-section">
        <h3>{title} ({filtered.length})</h3>
        {filtered.length === 0 ? (
          <div className="no-orders">
            <p>No {title.toLowerCase()} found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Waiter</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Items</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => (
                  <tr key={order.id} className={order.status === 'CANCELLED' ? 'cancelled-order' : ''}>
                    <td>#{order.id}</td>
                    <td>{order.customerUsername || 'N/A'}</td>
                    <td>{order.waiterUsername || 'N/A'}</td>
                    <td>{getStatusBadge(order.status)}</td>
                    <td>${(order.total || 0).toFixed(2)}</td>
                    <td>{order.items?.length || 0} items</td>
                    <td>{new Date(order.createdAt).toLocaleString()}</td>
                    <td>{order.type}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          className="btn btn-sm btn-info"
                          onClick={() => handleViewDetails(order)}
                        >
                          Details
                        </button>
                        {!['DELIVERED', 'CANCELLED'].includes(order.status) && (
                          <button 
                            className="btn btn-sm btn-warning"
                            onClick={() => handleUpdateStatus(order)}
                          >
                            Update Status
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="owner-orders">
      <div className="header-section">
        <h1>Owner Dashboard - Orders Overview</h1>
        <button 
          className={`btn btn-secondary ${refreshing ? 'loading' : ''}`}
          onClick={handleRefresh}
          disabled={refreshing}
        >
          {refreshing ? 'Refreshing...' : 'Refresh Orders'}
        </button>
      </div>
      
      <div className="orders-summary">
        <h3>Order Summary</h3>
        <div className="summary-stats">
          <div className="stat-card">
            <h4>Total Orders</h4>
            <p>{orders.length}</p>
          </div>
          <div className="stat-card">
            <h4>Ongoing Orders</h4>
            <p>{ongoingOrders.length}</p>
          </div>
          <div className="stat-card">
            <h4>Completed Orders</h4>
            <p>{pastOrders.length}</p>
          </div>
        </div>
      </div>

      <div className="filters-section">
        <div className="filter-controls">
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="form-select"
          >
            <option value="ALL">All Status</option>
            <option value="PLACED">Placed</option>
            <option value="PENDING">Pending</option>
            <option value="PREPARING">Preparing</option>
            <option value="SERVED">Served</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-control"
          />
        </div>
      </div>

      {renderOrdersTable(ongoingOrders, 'Ongoing Orders')}
      {renderOrdersTable(pastOrders, 'Past Orders')}

      {showDetailsModal && selectedOrder && (
        <OrderDetailsModal 
          order={selectedOrder} 
          onClose={handleCloseDetailsModal} 
        />
      )}

      {showStatusModal && selectedOrder && (
        <OrderStatusModal 
          order={selectedOrder} 
          onClose={handleCloseStatusModal} 
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
};

export default OwnerOrders;
