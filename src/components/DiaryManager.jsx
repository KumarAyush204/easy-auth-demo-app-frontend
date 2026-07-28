import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Home, Search, Calendar, LogOut } from 'lucide-react';

const AUTH_LOGOUT_URL = import.meta.env.VITE_AUTH_LOGOUT_URL || 
  (import.meta.env.VITE_AUTH_EXCHANGE_URL 
    ? import.meta.env.VITE_AUTH_EXCHANGE_URL.replace('handleToken', 'logout')
    : 'http://localhost:3001/api/logout');

const AUTH_VERIFY_URL = import.meta.env.VITE_AUTH_VERIFY_URL || 
  (import.meta.env.VITE_AUTH_EXCHANGE_URL 
    ? import.meta.env.VITE_AUTH_EXCHANGE_URL.replace('handleToken', 'verify')
    : 'http://localhost:3001/api/verify');

const DiaryManager = () => {
  const [entries, setEntries] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  // Load entries from localStorage on mount after verifying authentication
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(AUTH_VERIFY_URL, {
          method: 'GET',
          credentials: 'include'
        });
        if (response.ok) {
          setIsAuthenticated(true);
          const savedEntries = JSON.parse(localStorage.getItem('diary_entries') || '[]');
          setEntries(savedEntries);
        } else {
          navigate('/');
        }
      } catch (err) {
        console.error('Auth verification failed:', err);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, [navigate]);

  // Save entries to localStorage whenever they change
  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem('diary_entries', JSON.stringify(entries));
    }
  }, [entries, isAuthenticated]);

  const addEntry = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newEntry = {
      id: Date.now(),
      title,
      content,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setEntries([newEntry, ...entries]);
    setTitle('');
    setContent('');
  };

  const deleteEntry = (id) => {
    setEntries(entries.filter(entry => entry.id !== id));
  };

  const handleLogout = async () => {
    try {
      await fetch(AUTH_LOGOUT_URL, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (err) {
      console.error('Failed to call backend logout endpoint:', err);
    } finally {
      navigate('/');
    }
  };

  const filteredEntries = entries.filter(entry => 
    entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="auth-callback-container">
        <div className="callback-message">
          <div className="spinner"></div>
          <p>Verifying authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="diary-container">
      <nav className="diary-nav">
        <button onClick={() => navigate('/')} className="nav-icon-button">
          <Home size={24} />
        </button>
        <h1>My Diary</h1>
        <div className="search-bar">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Search entries..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button onClick={handleLogout} className="nav-icon-button logout-button" title="Logout">
          <LogOut size={24} />
        </button>
      </nav>

      <main className="diary-main">
        <section className="entry-form-section">
          <form onSubmit={addEntry} className="entry-form">
            <input 
              type="text" 
              placeholder="Title" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <textarea 
              placeholder="What's on your mind today?" 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            ></textarea>
            <button type="submit" className="add-button">
              <Plus size={20} />
              Add Entry
            </button>
          </form>
        </section>

        <section className="entries-list-section">
          {filteredEntries.length === 0 ? (
            <div className="empty-state">
              <Calendar size={48} />
              <p>No entries found. Start writing your story!</p>
            </div>
          ) : (
            filteredEntries.map(entry => (
              <div key={entry.id} className="diary-card">
                <div className="card-header">
                  <h3>{entry.title}</h3>
                  <button onClick={() => deleteEntry(entry.id)} className="delete-button">
                    <Trash2 size={18} />
                  </button>
                </div>
                <p className="card-meta">{entry.date} • {entry.time}</p>
                <p className="card-content">{entry.content}</p>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
};

export default DiaryManager;
