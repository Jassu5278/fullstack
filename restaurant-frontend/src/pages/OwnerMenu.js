import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import '../pages/CustomerMenu.css';

export default function OwnerMenu(){
  const [items,setItems]=useState([]);
  const [form,setForm]=useState({itemName:'',price:'',category:'',description:'',imageUrl:''});
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/api/menu');
      setItems(response.data);
    } catch (err) {
      setError('Failed to load menu items');
      console.error('Error loading menu:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    load(); 
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      if (editingId) {
        // Update existing item
        await api.patch(`/api/menu/${editingId}`, {...form, price: Number(form.price)});
        setEditingId(null);
      } else {
        // Add new item
        await api.post('/api/menu', {...form, price: Number(form.price)});
      }
      setForm({itemName:'',price:'',category:'',description:'',imageUrl:''});
      await load();
    } catch (err) {
      setError(editingId ? 'Failed to update menu item' : 'Failed to add menu item');
      console.error('Error submitting form:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleModify = (item) => {
    setForm({
      itemName: item.itemName,
      price: item.price,
      category: item.category,
      description: item.description,
      imageUrl: item.imageUrl
    });
    setEditingId(item.id);
  };

  const handleCancelEdit = () => {
    setForm({itemName:'',price:'',category:'',description:'',imageUrl:''});
    setEditingId(null);
    setError(null);
  };

  const del = async (id) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      try {
        setLoading(true);
        setError(null);
        await api.delete(`/api/menu/${id}`);
        await load();
      } catch (err) {
        setError('Failed to delete menu item');
        console.error('Error deleting menu item:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <>
      <h3>Menu Management</h3>
      
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError(null)}></button>
        </div>
      )}
      
      <form className="row g-2 mb-3" onSubmit={submit}>
        <div className="col-md-2">
          <input 
            className="form-control" 
            placeholder="Item Name" 
            value={form.itemName} 
            onChange={e=>setForm({...form,itemName:e.target.value})}
            disabled={loading}
          />
        </div>
        <div className="col-md-2">
          <input 
            className="form-control" 
            placeholder="Price" 
            type="number" 
            value={form.price} 
            onChange={e=>setForm({...form,price:e.target.value})}
            disabled={loading}
          />
        </div>
        <div className="col-md-2">
          <input 
            className="form-control" 
            placeholder="Category" 
            value={form.category} 
            onChange={e=>setForm({...form,category:e.target.value})}
            disabled={loading}
          />
        </div>
        <div className="col-md-3">
          <input 
            className="form-control" 
            placeholder="Description" 
            value={form.description} 
            onChange={e=>setForm({...form,description:e.target.value})}
            disabled={loading}
          />
        </div>
        <div className="col-md-2">
          <input 
            className="form-control" 
            placeholder="Image URL" 
            value={form.imageUrl} 
            onChange={e=>setForm({...form,imageUrl:e.target.value})}
            disabled={loading}
          />
        </div>
        <div className="col-auto">
          <button 
            type="submit" 
            className="btn btn-primary me-2" 
            disabled={loading}
          >
            {loading ? 'Processing...' : (editingId ? 'Update' : 'Add')}
          </button>
          {editingId && (
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={handleCancelEdit}
              disabled={loading}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>
      
      {loading && !items.length && (
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}
      
      <div className="row g-3">
        {items.map(m=>(
          <div className="col-md-6 col-lg-4" key={m.id}>
            <div className="card menu-item-card h-100">
              <div className="image-container">
                {m.imageUrl ? (
                  <img 
                    src={m.imageUrl} 
                    alt={m.itemName} 
                    className="menu-item-image"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400';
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
                <p className="card-text"><small className="text-muted">Category: {m.category}</small></p>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="price">${m.price}</span>
                  <div>
                    <button 
                      className="btn btn-sm btn-info me-2" 
                      onClick={()=>handleModify(m)}
                      disabled={loading}
                    >
                      Modify
                    </button>
                    <button 
                      className="btn btn-sm btn-danger" 
                      onClick={()=>del(m.id)}
                      disabled={loading}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
