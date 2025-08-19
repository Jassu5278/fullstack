import { useState, useEffect, useCallback } from 'react';
import axios from '../api/axios';
import './OwnerOrders.css';
import OrderDetailsModal from '../components/OrderDetailsModal';

const OwnerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [ongoingOrders, setOngoingOrders] = useState([]);
  const [pastOrders, setPastOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAllOrders();
    // eslint-disable-next-line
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

  const getStatusColor = (status) => {
    const colors = {
      PLACED: '#ff9800',
      PENDING: '#2196f3',
      PREPARING: '#9c27b0',
      READY: '#4caf50',
      DELIVERED: '#2e7d32',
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

  const handleViewDetails = async (orderSummary) => { // Renamed parameter for clarity
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/orders/${orderSummary.id}/details`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setSelectedOrder(response.data); // Set the full OrderDetailDto
      setShowModal(true);
    } catch (err) {
      console.error('Error fetching order details:', err);
      setError(err.response?.data?.message || 'Failed to load order details');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedOrder(null);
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
                      <button 
                        className="btn btn-sm btn-info"
                        onClick={() => handleViewDetails(order)}
                      >
                        View Details
                      </button>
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

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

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
      
      <div className="filters-section">
        <div className="filter-group">
          <label>Filter by Status:</label>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="PLACED">Placed</option>
            <option value="PENDING">Pending</option>
            <option value="PREPARING">Preparing</option>
            <option value="READY">Ready</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
        
        <div className="filter-group">
          <label>Search:</label>
          <input 
            type="text" 
            placeholder="Search by ID, customer, or waiter..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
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
            <h4>Past Orders</h4>
            <p>{pastOrders.length}</p>
          </div>
        </div>
      </div>

      <div className="orders-container">
        {renderOrdersTable(ongoingOrders, 'Ongoing Orders')}
        {renderOrdersTable(pastOrders, 'Past Orders')}
      </div>

      {showModal && selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={handleCloseModal}
          onRefresh={fetchAllOrders}
        />
      )}
    </div>
  );
};

export default OwnerOrders;
