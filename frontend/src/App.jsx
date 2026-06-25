import React, { useState, useEffect, useMemo } from 'react';
import { io } from 'socket.io-client';
import { Search, Loader2, RefreshCw, Layers, CheckCircle2, AlertTriangle, X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000';

function App() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [isConnected, setIsConnected] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) =>
      prev.map((toast) =>
        toast.id === id ? { ...toast, exiting: true } : toast
      )
    );
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 300);
  };

  const fetchDishes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/api/dishes`);
      if (!response.ok) {
        throw new Error('Failed to fetch dishes from the database.');
      }
      const data = await response.ok ? await response.json() : [];
      setDishes(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
      showToast('Error connecting to backend database', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDishes();

    const socket = io(API_BASE_URL);

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Socket.io connected');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Socket.io disconnected');
    });

    socket.on('dish-updated', (updatedDish) => {
      console.log('Real-time dish update received:', updatedDish);
      
      setDishes((prevDishes) => {
        const exists = prevDishes.some((d) => d.dishId === updatedDish.dishId);
        if (!exists) {
          return [...prevDishes, updatedDish];
        }
        
        const prevDish = prevDishes.find((d) => d.dishId === updatedDish.dishId);
        const isStateChanged = prevDish && prevDish.isPublished !== updatedDish.isPublished;
        
        if (isStateChanged) {
          showToast(
            `"${updatedDish.dishName}" updated by backend to: ${updatedDish.isPublished ? 'Published 🟢' : 'Draft 🟡'}`,
            'info'
          );
        }

        return prevDishes.map((dish) =>
          dish.dishId === updatedDish.dishId ? updatedDish : dish
        );
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleToggleStatus = async (dishId, currentStatus, dishName) => {
    try {
      setDishes((prev) =>
        prev.map((dish) =>
          dish.dishId === dishId ? { ...dish, isPublished: !currentStatus } : dish
        )
      );

      const response = await fetch(`${API_BASE_URL}/api/dishes/${dishId}/toggle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to update dish status on the server.');
      }
      
      const updatedDish = await response.json();
      
      setDishes((prev) =>
        prev.map((dish) =>
          dish.dishId === dishId ? updatedDish : dish
        )
      );
      
      showToast(`Successfully toggled status for "${dishName}"`, 'success');
    } catch (err) {
      console.error(err);
      setDishes((prev) =>
        prev.map((dish) =>
          dish.dishId === dishId ? { ...dish, isPublished: currentStatus } : dish
        )
      );
      showToast(err.message || 'Error updating status', 'error');
    }
  };

  const filteredDishes = useMemo(() => {
    return dishes.filter((dish) => {
      const matchesSearch = dish.dishName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter =
        filter === 'all' ||
        (filter === 'published' && dish.isPublished) ||
        (filter === 'draft' && !dish.isPublished);
      return matchesSearch && matchesFilter;
    });
  }, [dishes, searchTerm, filter]);

  return (
    <div className="app-container">
      <div className="decor-blob blob-1"></div>
      <div className="decor-blob blob-2"></div>

      <header>
        <div className="title-section">
          <h1>Gastronome Dashboard</h1>
          <p className="subtitle">
            Manage your gourmet dish directory and monitor publishing status in real-time.
          </p>
          <div className="status-indicator-bar">
            <span className={`status-dot ${isConnected ? 'connected' : ''}`}></span>
            <span>{isConnected ? 'Real-Time Sync Active' : 'Connecting to Server...'}</span>
          </div>
        </div>
      </header>

      <div className="controls-bar">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search dishes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Dishes ({dishes.length})
          </button>
          <button
            className={`filter-btn ${filter === 'published' ? 'active' : ''}`}
            onClick={() => setFilter('published')}
          >
            Published ({dishes.filter(d => d.isPublished).length})
          </button>
          <button
            className={`filter-btn ${filter === 'draft' ? 'active' : ''}`}
            onClick={() => setFilter('draft')}
          >
            Drafts ({dishes.filter(d => !d.isPublished).length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="dishes-grid">
          {[1, 2, 3, 4, 5].map((n) => (
            <div className="skeleton-card" key={n}>
              <div className="skeleton-image"></div>
              <div className="skeleton-details">
                <div className="skeleton-text long"></div>
                <div className="skeleton-text short"></div>
                <div style={{ marginTop: 'auto' }} className="skeleton-text short"></div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="empty-container">
          <AlertTriangle size={48} color="#ef4444" style={{ marginBottom: '1rem' }} />
          <h2 className="empty-title">Connection Error</h2>
          <p className="empty-desc" style={{ marginBottom: '1.5rem' }}>{error}</p>
          <button className="filter-btn active" onClick={fetchDishes}>
            <RefreshCw size={16} style={{ marginRight: '0.5rem', display: 'inline-block', verticalAlign: 'middle' }} />
            Retry Connection
          </button>
        </div>
      ) : filteredDishes.length === 0 ? (
        <div className="empty-container">
          <Layers size={48} color="#64748b" style={{ marginBottom: '1rem' }} />
          <h2 className="empty-title">No Dishes Found</h2>
          <p className="empty-desc">
            {searchTerm ? `No dishes match your search "${searchTerm}"` : 'Your database is currently empty.'}
          </p>
        </div>
      ) : (
        <div className="dishes-grid">
          {filteredDishes.map((dish) => (
            <div className="dish-card" key={dish.dishId}>
              <div className="image-container">
                <img src={dish.imageUrl} alt={dish.dishName} className="dish-image" loading="lazy" />
                <div className="image-overlay">
                  <span className={`badge ${dish.isPublished ? 'published' : 'draft'}`}>
                    {dish.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
              </div>

              <div className="card-details">
                <div className="card-info">
                  <h2 className="dish-name">{dish.dishName}</h2>
                  <span className="dish-id-badge">ID: {dish.dishId}</span>
                </div>

                <div className="card-actions">
                  <span className="status-label">Publish Status</span>
                  <div className="switch-container">
                    <input
                      type="checkbox"
                      id={`toggle-${dish.dishId}`}
                      className="switch-input"
                      checked={dish.isPublished}
                      onChange={() =>
                        handleToggleStatus(dish.dishId, dish.isPublished, dish.dishName)
                      }
                    />
                    <label htmlFor={`toggle-${dish.dishId}`} className="switch-label"></label>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="toast-container">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast ${toast.exiting ? 'exit' : ''}`}
            role="alert"
          >
            {toast.type === 'success' && <CheckCircle2 size={18} color="#10b981" />}
            {toast.type === 'error' && <AlertTriangle size={18} color="#ef4444" />}
            {toast.type === 'info' && <RefreshCw size={18} color="#6366f1" className="spinner-micro" style={{ animation: 'spin 2s linear infinite' }} />}
            <span className="toast-message">{toast.message}</span>
            <button className="toast-close-btn" onClick={() => removeToast(toast.id)}>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
