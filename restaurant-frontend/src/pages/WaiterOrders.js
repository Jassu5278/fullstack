import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import OrderStatusModal from '../components/OrderStatusModal';
import AddToOrderModal from '../components/AddToOrderModal';

export default function WaiterOrders() {
  const { auth, isAuthed } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showAddItemsModal, setShowAddItemsModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    const getMyOrders = () => {
      if (!auth.user) return [];
      return orders.filter(order => order.waiterUsername === auth.user);
    };

    const filterOrders = () => {
      let filtered = getMyOrders();

      // Filter by status
      if (filterStatus !== 'ALL') {
        filtered = filtered.filter(order => order.status === filterStatus);
      }

      // Filter by search term (table number or order ID)
      if (searchTerm) {
        filtered = filtered.filter(order => 
          order.id.toString().includes(searchTerm) || 
          (order.tableNumber && order.tableNumber.toString().includes(searchTerm))
        );
      }

      // Filter by date
      if (dateFilter) {
        const selectedDate = new Date(dateFilter);
        selectedDate.setHours(0, 0, 0, 0);
        
        filtered = filtered.filter(order => {
          const orderDate = new Date(order.createdAt);
          orderDate.setHours(0, 0, 0, 0);
          return orderDate.getTime() === selectedDate.getTime();
        });
      }

      // Sort by creation date (newest first)
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      setFilteredOrders(filtered);
    };

    filterOrders();
  }, [orders, filterStatus, searchTerm, dateFilter, auth.user]);

  const loadOrders = async () => {
    try {
      const response = await api.get('/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = (order) => {
    setSelectedOrder(order);
    setShowStatusModal(true);
  };

  const handleAddItems = (order) => {
    setSelectedOrder(order);
    setShowAddItemsModal(true);
  };

  const handleStatusUpdate = (orderId, newStatus) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  const handleOrderUpdated = () => {
    loadOrders();
  };

  const getStatusColor = (status) => {
    const colors = {
      'PLACED': 'warning',
      'PREPARING': 'info',
      'READY': 'primary',
      'SERVED': 'success',
      'CANCELLED': 'danger'
    };
    return colors[status] || 'secondary';
  };

  const getStatusOptions = () => {
    return ['ALL', 'PLACED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'];
  };

  const getTotalRevenue = () => {
    return filteredOrders
      .filter(order => order.status === 'SERVED')
      .reduce((sum, order) => sum + (order.totalAmount || 0), 0);
  };

  const getTotalOrders = () => {
    return filteredOrders.length;
  };

  if (!isAuthed) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return <div className="container mt-4">Loading orders...</div>;
  }

  return (
    <div className="container-fluid mt-4">
      <h2>My Order History - {auth.user}</h2>
      
      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <h5 className="card-title">Total Orders</h5>
              <h3>{getTotalOrders()}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <h5 className="card-title">Revenue (Served)</h5>
              <h3>₹{getTotalRevenue().toFixed(2)}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <h5 className="card-title">Active Orders</h5>
              <h3>{filteredOrders.filter(o => ['PLACED', 'PREPARING', 'READY'].includes(o.status)).length}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-secondary text-white">
            <div className="card-body">
              <h5 className="card-title">Completed</h5>
              <h3>{filteredOrders.filter(o => ['SERVED', 'CANCELLED'].includes(o.status)).length}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-header">
          <h5>Filter Orders</h5>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-3">
              <label className="form-label">Status</label>
              <select 
                className="form-select" 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                {getStatusOptions().map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Search</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Order ID or Table #" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Date</label>
              <input 
                type="date" 
                className="form-control" 
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Actions</label>
              <div>
                <button 
                  className="btn btn-secondary me-2" 
                  onClick={() => {
                    setFilterStatus('ALL');
                    setSearchTerm('');
                    setDateFilter('');
                  }}
                >
                  Reset
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={() => window.print()}
                >
                  Print Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card">
        <div className="card-header">
          <h5>Order Details</h5>
        </div>
        <div className="card-body">
          {filteredOrders.length === 0 ? (
            <p className="text-muted">No orders found matching your criteria.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Table</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(order => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>Table {order.tableNumber || 'N/A'}</td>
                      <td>
                        <small>
                          {order.items?.slice(0, 2).map(item => item.itemName).join(', ') || 'N/A'}
                          {order.items?.length > 2 && ` +${order.items.length - 2} more`}
                        </small>
                      </td>
                      <td>${order.totalAmount?.toFixed(2) || '0.00'}</td>
                      <td>
                        <span className={`badge bg-${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <small>{new Date(order.createdAt).toLocaleString()}</small>
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-primary me-1"
                          onClick={() => handleUpdateStatus(order)}
                        >
                          Update Status
                        </button>
                        {order.status !== 'SERVED' && order.status !== 'CANCELLED' && (
                          <button 
                            className="btn btn-sm btn-success"
                            onClick={() => handleAddItems(order)}
                          >
                            Add Items
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showStatusModal && selectedOrder && (
        <OrderStatusModal 
          order={selectedOrder} 
          onClose={() => setShowStatusModal(false)} 
          onStatusUpdate={handleStatusUpdate}
        />
      )}

      {showAddItemsModal && selectedOrder && (
        <AddToOrderModal 
          order={selectedOrder} 
          onClose={() => setShowAddItemsModal(false)} 
          onOrderUpdated={handleOrderUpdated}
        />
      )}
    </div>
  );
}
