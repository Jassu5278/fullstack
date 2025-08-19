import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import './Modal-enhanced.css'; // Assuming this CSS is for modal styling

export default function AddToOrderModal({ order, onClose, onOrderUpdated }) {
  const [menu, setMenu] = useState([]);
  // Initialize selectedItems with existing order items
  const [selectedItems, setSelectedItems] = useState(
    order.items ? order.items.map(item => ({
      menuItemId: item.menuItem.id,
      quantity: item.quantity,
      itemName: item.menuItem.itemName,
      price: item.itemPrice,
      imageUrl: item.menuItem.imageUrl,
      category: item.menuItem.category
    })) : []
  );
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    loadMenu();
  }, []);

  const loadMenu = async () => {
    try {
      const response = await api.get('/api/menu');
      setMenu(response.data);
    } catch (error) {
      console.error('Error loading menu:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError('Unable to load menu. Please refresh the page and try again.');
      }
    }
  };

  const addItem = (menuItem) => {
    setSelectedItems(prev => {
      const existing = prev.find(item => item.menuItemId === menuItem.id);
      if (existing) {
        return prev.map(item =>
          item.menuItemId === menuItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, {
        menuItemId: menuItem.id,
        quantity: 1,
        itemName: menuItem.itemName,
        price: menuItem.price,
        imageUrl: menuItem.imageUrl,
        category: menuItem.category
      }];
    });
  };

  const removeItem = (menuItemId) => {
    setSelectedItems(prev => prev.filter(item => item.menuItemId !== menuItemId));
  };

  const updateQuantity = (menuItemId, quantity) => {
    if (quantity <= 0) {
      removeItem(menuItemId);
      return;
    }
    setSelectedItems(prev =>
      prev.map(item =>
        item.menuItemId === menuItemId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const handleUpdateOrder = async () => { // Renamed from handleAddItems
    if (selectedItems.length === 0) {
      alert('Order cannot be empty. Please add items or cancel.');
      return;
    }

    try {
      setLoading(true);
      setAuthError(null);

      // Send updatedItems to the backend
      await api.patch(`/api/orders/${order.id}`, {
        updatedItems: selectedItems.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity
        }))
      });

      onOrderUpdated(); // Refresh parent component's order list
      onClose(); // Close the modal
    } catch (error) {
      console.error('Error updating order:', error); // Updated error message
      if (error.response?.status === 401) {
        setAuthError('Session expired. Please refresh the page and try again.');
      } else if (error.response?.status === 403) {
        setAuthError('Access denied. Please ensure you have waiter privileges.');
      } else {
        setAuthError(`Failed to update order: ${error.response?.data?.message || error.message}`); // More specific error
      }
    } finally {
      setLoading(false);
    }
  };

  const getTotalPrice = () => {
    return selectedItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  if (authError) {
    return (
      <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Error</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              <div className="alert alert-danger">
                {authError}
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-xl"> {/* Changed to modal-xl for more space */}
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Modify Order #{order?.id}</h5> {/* Updated title */}
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="row">
              {/* Current Order Items Section */}
              <div className="col-md-6">
                <h6>Current Order Items ({selectedItems.length})</h6>
                {selectedItems.length === 0 ? (
                  <p className="text-muted">No items in this order.</p>
                ) : (
                  <div className="list-group mb-3">
                    {selectedItems.map(item => (
                      <div key={item.menuItemId} className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                          <h6 className="mb-0">{item.itemName}</h6>
                          <small className="text-muted">₹{item.price} x {item.quantity}</small>
                        </div>
                        <div>
                          <button
                            className="btn btn-sm btn-outline-secondary me-1"
                            onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                          >
                            -
                          </button>
                          <span className="mx-2">{item.quantity}</span>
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
                <div className="text-end">
                  <strong>Total: ₹{getTotalPrice().toFixed(2)}</strong>
                </div>
              </div>

              {/* Menu Items for Adding */}
              <div className="col-md-6">
                <h6>Add More Items</h6>
                <div className="row g-2 menu-scrollable-area"> {/* Added scrollable area */}
                  {menu.map(item => (
                    <div key={item.id} className="col-12">
                      <div className="card menu-item-card h-100">
                        <div className="card-body d-flex justify-content-between align-items-center">
                          <div>
                            <h6 className="card-title mb-0">{item.itemName}</h6>
                            <p className="card-text mb-0">₹{item.price}</p>
                          </div>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => addItem(item)}
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleUpdateOrder} // Updated function call
              disabled={loading || selectedItems.length === 0}
            >
              {loading ? 'Updating...' : 'Update Order'} {/* Updated button text */}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

