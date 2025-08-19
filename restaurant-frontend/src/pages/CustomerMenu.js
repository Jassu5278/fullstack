import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import './CustomerMenu.css';
import { useAuth } from '../context/AuthContext';

export default function CustomerMenu() {
  const { auth } = useAuth();
  const [menu, setMenu] = useState([]);
  const [tables, setTables] = useState([]); // New state for tables
  const [type, setType] = useState('DINE_IN');
  const [tableNumber, setTableNumber] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [menuRes, tablesRes] = await Promise.all([
          api.get('/api/menu'),
          api.get('/api/tables') // Fetch tables
        ]);
        setMenu(menuRes.data);
        setTables(tablesRes.data.filter(t => t.available)); // Filter for available tables
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    loadData();
  }, []);

  const add = (id) => {
    const menuItem = menu.find(m => m.id === id);
    setItems(prev => {
      const i = prev.findIndex(p => p.menuItemId === id);
      if (i >= 0) {
        const c = [...prev];
        c[i].quantity += 1;
        return c;
      }
      return [...prev, { menuItemId: id, quantity: 1, itemName: menuItem.itemName, price: menuItem.price }];
    });
  };

  const remove = (id) => {
    setItems(prev => {
      const i = prev.findIndex(p => p.menuItemId === id);
      if (i >= 0) {
        const c = [...prev];
        if (c[i].quantity > 1) {
          c[i].quantity -= 1;
          return c;
        }
        return prev.filter(item => item.menuItemId !== id);
      }
      return prev;
    });
  };

  const getTotalPrice = () => {
    return items.reduce((total, item) => {
      const menuItem = menu.find(m => m.id === item.menuItemId);
      return total + (menuItem ? menuItem.price * item.quantity : 0);
    }, 0);
  };

  const place = async () => {
    if (auth.role === 'WAITER') {
      const payload = {
        type,
        tableNumber: type === 'DINE_IN' ? Number(tableNumber) : undefined,
        items: items.map(item => ({ menuItemId: item.menuItemId, quantity: item.quantity }))
      };
      const { data } = await api.post('/api/orders/universal', payload);
      alert(`Order placed! Your order id is ${data.id}`);
      localStorage.setItem('lastOrderId', data.id);
      setItems([]);
    } else {
      const payload = {
        customerId: Number(customerId),
        type,
        tableNumber: type === 'DINE_IN' ? Number(tableNumber) : undefined,
        deliveryAddress: type === 'DELIVERY' ? deliveryAddress : undefined,
        items: items.map(item => ({ menuItemId: item.menuItemId, quantity: item.quantity }))
      };
      const { data } = await api.post('/api/orders', payload);
      alert(`Order placed! Your order id is ${data.id}`);
      localStorage.setItem('lastOrderId', data.id);
      setItems([]);
    }
  };

  return (
    <div className="customer-menu-container">
      <h3 className="page-title">Order Food</h3>
      <div className="menu-layout">
        <div className="order-form-section">
          {auth.role !== 'WAITER' && (
            <div className="form-group">
              <label className="form-label">Customer ID</label>
              <input
                type="number"
                className="form-control"
                value={customerId}
                onChange={e => setCustomerId(e.target.value)}
                placeholder="Enter your customer ID"
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Order Type</label>
            <select
              className="form-select"
              value={type}
              onChange={e => setType(e.target.value)}
            >
              <option value="DINE_IN">Dine In</option>
              <option value="DELIVERY">Delivery</option>
            </select>
          </div>

          {type === 'DINE_IN' ? (
            <div className="form-group">
              <label className="form-label">Table Number</label>
              <select
                className="form-select"
                value={tableNumber}
                onChange={e => setTableNumber(e.target.value)}
              >
                <option value="">Select an available table</option>
                {tables.map(t => (
                  <option key={t.id} value={t.tableNumber}>
                    Table {t.tableNumber}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label">Delivery Address</label>
              <textarea
                className="form-control"
                value={deliveryAddress}
                onChange={e => setDeliveryAddress(e.target.value)}
                placeholder="Enter delivery address"
                rows="3"
              />
            </div>
          )}

          <div className="cart-section">
            <h5>Your Cart</h5>
            {items.length === 0 ? (
              <p className="text-muted">Your cart is empty</p>
            ) : (
              <>
                <div className="cart-items">
                  {items.map(item => (
                    <div key={item.menuItemId} className="cart-item">
                      <div className="cart-item-info">
                        <span className="cart-item-name">{item.itemName}</span>
                        <span className="cart-item-price">₹{item.price}</span>
                      </div>
                      <div className="cart-item-controls">
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => remove(item.menuItemId)}
                        >
                          -
                        </button>
                        <span className="cart-item-quantity">{item.quantity}</span>
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => add(item.menuItemId)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-total">
                  <strong>Total: ${getTotalPrice().toFixed(2)}</strong>
                </div>
              </>
            )}
          </div>

          <button
            className="btn btn-success w-100 mt-3"
            onClick={place}
            disabled={(auth.role !== 'WAITER' && !customerId) || items.length === 0 || (type === 'DINE_IN' && !tableNumber)}
          >
            Place Order
          </button>
        </div>

        <div className="menu-section">
          <h5 className="section-title">Menu Items</h5>
          <div className="menu-grid">
            {menu.map(m => (
              <div className="menu-item-wrapper" key={m.id}>
                <div className="card menu-item-card">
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
                        onLoad={(e) => {
                          e.target.classList.add('loaded');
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
                    <div className="card-footer">
                      <span className="price">${m.price}</span>
                      <button
                        className="btn btn-primary"
                        onClick={() => add(m.id)}
                      >
                        Add to Cart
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
  );
}