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

const AUTH_POSTS_URL = import.meta.env.VITE_AUTH_POSTS_URL || 
  (import.meta.env.VITE_AUTH_EXCHANGE_URL 
    ? import.meta.env.VITE_AUTH_EXCHANGE_URL.replace('handleToken', 'posts')
    : 'http://localhost:3001/api/posts');

const AUTH_CREATE_URL = import.meta.env.VITE_AUTH_CREATE_URL || 
  (import.meta.env.VITE_AUTH_EXCHANGE_URL 
    ? import.meta.env.VITE_AUTH_EXCHANGE_URL.replace('handleToken', 'create')
    : 'http://localhost:3001/api/create');

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${d.toLocaleDateString()} • ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};

const DiaryManager = () => {
  const [entries, setEntries] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  // Verify auth on mount and load entries from database
  useEffect(() => {
    const checkAuthAndLoadEntries = async () => {
      try {
        const authResponse = await fetch(AUTH_VERIFY_URL, {
          method: 'GET',
          credentials: 'include'
        });
        if (authResponse.ok) {
          setIsAuthenticated(true);
          // Fetch database entries
          const postsResponse = await fetch(AUTH_POSTS_URL, {
            method: 'GET',
            credentials: 'include'
          });
          if (postsResponse.ok) {
            const data = await postsResponse.json();
            setEntries(data);
          }
        } else {
          navigate('/');
        }
      } catch (err) {
        console.error('Auth or loading failed:', err);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    checkAuthAndLoadEntries();
  }, [navigate]);

  const addEntry = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    try {
      const response = await fetch(AUTH_CREATE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          title,
          post: content
        })
      });
      if (response.ok) {
        const newEntry = {
          _id: Date.now().toString(), // local temporary ID
          title,
          post: content,
          createdAt: new Date().toISOString()
        };
        setEntries([newEntry, ...entries]);
        setTitle('');
        setContent('');
      } else {
        alert('Failed to save entry to server.');
      }
    } catch (err) {
      console.error('Error adding entry:', err);
      alert('Error connecting to backend server.');
    }
  };

  const deleteEntry = (id) => {
    // Keep local delete logic in UI state for now since backend delete is not yet defined
    setEntries(entries.filter(entry => (entry._id || entry.id) !== id));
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
            filteredEntries.map(entry => {
              const entryId = entry._id || entry.id;
              return (
                <div key={entryId} className="diary-card">
                  <div className="card-header">
                    <h3>{entry.title}</h3>
                    <button onClick={() => deleteEntry(entryId)} className="delete-button">
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <p className="card-meta">
                    {entry.createdAt ? formatDate(entry.createdAt) : `${entry.date} • ${entry.time}`}
                  </p>
                  <p className="card-content">{entry.post || entry.content}</p>
                </div>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
};

export default DiaryManager;
