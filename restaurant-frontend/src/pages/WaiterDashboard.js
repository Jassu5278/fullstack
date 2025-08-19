// ...existing code...
import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import OrderStatusModal from '../components/OrderStatusModal';
import AddToOrderModal from '../components/AddToOrderModal';
import '../pages/CustomerMenu.css';

export default function WaiterDashboard() {
  const { username, isAuthed, role } = useAuth();
  const [tables, setTables] = useState([]);
  const [menu, setMenu] = useState([]);
  const [tableNumber, setTableNumber] = useState('');
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('new-order');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showAddItemsModal, setShowAddItemsModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  

  useEffect(() => {
    loadInitialData();
    loadOrders();
  }, []);

  const loadInitialData = async () => {
    try {
      const [tablesRes, menuRes] = await Promise.all([
        api.get('/api/tables'),
        api.get('/api/menu')
      ]);
      setTables(tablesRes.data);
      setMenu(menuRes.data);
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  const loadOrders = async () => {
    try {
      const response = await api.get('/api/orders/waiter');
      setOrders(response.data);
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const addItem = (id) => {
    const menuItem = menu.find(m => m.id === id);
    setItems(prev => {
      const i = prev.findIndex(p => p.menuItemId === id);
      if (i >= 0) {
        const copy = [...prev];
        copy[i].quantity += 1;
        return copy;
      }
      return [...prev, { 
        menuItemId: id, 
        quantity: 1, 
        itemName: menuItem.itemName,
        price: menuItem.price,
        imageUrl: menuItem.imageUrl,
        category: menuItem.category
      }];
    });
  };

  const removeItem = (id) => {
    setItems(prev => prev.filter(item => item.menuItemId !== id));
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems(prev => 
      prev.map(item => 
        item.menuItemId === id 
          ? { ...item, quantity }
          : item
      )
    );
  };

  const createOrder = async () => {
    if (role !== 'WAITER') {
      alert('Please login as a waiter');
      return;
    }

    if (!tableNumber || items.length === 0) {
      alert('Please select table and add items.');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        tableNumber: Number(tableNumber),
        type: 'DINE_IN',
        items: items.map(item => ({ menuItemId: item.menuItemId, quantity: item.quantity }))
      };

      const { data } = await api.post('/api/orders/universal', payload);
      alert(`✅ Order created successfully with id ${data.id}`);
      setItems([]);
      setTableNumber('');
      loadOrders();
    } catch (err) {
      console.error('❌ Order creation failed:', err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        alert('Authentication failed. Please login again.');
      } else {
        alert(`Failed to create order: ${err.response?.data?.message || err.message}`);
      }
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

  const getMyOrders = () => {
    if (!username) return [];
    return orders.filter(order => order.waiterUsername === username);
  };

  const getActiveOrders = () => {
    const activeOrders = getMyOrders().filter(order => 
      ['PLACED', 'PREPARING', 'READY', 'SERVED'].includes(order.status)
    );
    console.log('Active Orders:', activeOrders);
    return activeOrders;
  };

  const getCompletedOrders = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to the beginning of today

    return getMyOrders().filter(order => {
      const orderDate = new Date(order.createdAt);
      orderDate.setHours(0, 0, 0, 0); // Set to the beginning of the order's day

      return (
        ['DELIVERED', 'CANCELLED'].includes(order.status) &&
        orderDate.getTime() === today.getTime() // Compare timestamps for the same day
      );
    });
  };

  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (!isAuthed) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="container-fluid mt-4">
      <h2>Waiter Dashboard - Welcome {username || 'Waiter'}!</h2>
      
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'new-order' ? 'active' : ''}`}
            onClick={() => setActiveTab('new-order')}
          >
            New Order
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'active' ? 'active' : ''}`}
            onClick={() => setActiveTab('active')}
          >
            Active Orders ({getActiveOrders().length})
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            Completed Orders ({getCompletedOrders().length})
          </button>
        </li>
      </ul>

      {activeTab === 'new-order' && (
        <div className="row">
          <div className="col-md-4">
            <div className="card">
              <div className="card-header">
                <h5>New Order</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label">Table</label>
                  <select
                    className="form-select"
                    value={tableNumber}
                    onChange={e => setTableNumber(e.target.value)}
                  >
                    <option value="">Select table</option>
                    {tables.filter(t => t.available).map(t => (
                      <option key={t.id} value={t.tableNumber}>
                        Table {t.tableNumber}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Customer</label>
                  
                </div>

                <div className="mb-3">
                  <h6>Order Items</h6>
                  {items.length === 0 ? (
                    <p className="text-muted">No items added yet</p>
                  ) : (
                    <div className="list-group">
                      {items.map(item => (
                        <div key={item.menuItemId} className="list-group-item d-flex justify-content-between align-items-center">
                          <div>
                            <h6 className="mb-0">{item.itemName}</h6>
                            <small className="text-muted">Qty: {item.quantity} × ₹{item.price}</small>
                          </div>
                          <div>
                            <button 
                              className="btn btn-sm btn-outline-secondary me-1"
                              onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                            >
                              -
                            </button>
                            <span>{item.quantity}</span>
                            <button 
                              className="btn btn-sm btn-outline-secondary ms-1"
                              onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                            >
                              +
                            </button>
                            <button 
                              className="btn btn-sm btn-danger ms-2"
                              onClick={() => removeItem(item.menuItemId)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <strong>Total: ${totalAmount.toFixed(2)}</strong>
                </div>

                <button
                  className="btn btn-primary w-100"
                  onClick={createOrder}
                  disabled={!tableNumber || items.length === 0 || loading}
                >
                  {loading ? 'Creating Order...' : 'Place Order'}
                </button>
              </div>
            </div>
          </div>

          <div className="col-md-8">
            <div className="card">
              <div className="card-header">
                <h5>Menu</h5>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  {menu.map(m => (
                    <div className="col-md-6 col-lg-4" key={m.id}>
                      <div className="card menu-item-card h-100">
                        <div className="image-container">
                          {m.imageUrl ? (
                            <img 
                              src={m.imageUrl} 
                              alt={m.itemName} 
                              className="menu-item-image"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                                e.target.alt = 'Food image not available';
                              }}
                            />
                          ) : (
                            <div className="no-image-placeholder">
                              <span>No Image Available</span>
                            </div>
                          )}
                        </div>
                        <div className="card-body">
                          <h5 className="card-title">{m.itemName}</h5>
                          <p className="card-text description">{m.description}</p>
                          <div className="d-flex justify-content-between align-items-center">
                            <span className="price">₹{m.price}</span>
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => addItem(m.id)}
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {(activeTab === 'active' || activeTab === 'completed') && (
        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-header">
                <h5>{activeTab === 'active' ? 'Active Orders' : 'Completed Orders'}</h5>
              </div>
              <div className="card-body">
                {(activeTab === 'active' ? getActiveOrders() : getCompletedOrders()).length === 0 ? (
                  <p className="text-muted">No orders found</p>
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
                        {(activeTab === 'active' ? getActiveOrders() : getCompletedOrders()).map(order => (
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
                              {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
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
          </div>
        </div>
      )}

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
// ...existing code...