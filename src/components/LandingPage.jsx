import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Book, PenLine } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const authBaseUrl = import.meta.env.VITE_AUTH_BASE_URL || 'http://localhost:8081/client';
  const pid = '5f8a8bb5-ad3a-439a-a4c2-897783c4bce0';
  // Callback URL for the auth service to redirect back to after login/register
  const redirectUri = `${window.location.origin}/auth/callback`;

  const buildAuthUrl = (path) =>
    `${authBaseUrl}/${path}?pid=${encodeURIComponent(pid)}&redirect_uri=${encodeURIComponent(redirectUri)}`;

  return (
    <div className="landing-container">
      <header className="hero-section">
        <div className="hero-content">
          <Book size={64} className="hero-icon" />
          <h1>Dear Diary</h1>
          <p>Capture your thoughts, dreams, and memories in a safe and beautiful space.</p>
          <div className="hero-actions">
            <button
              className="cta-button"
              onClick={() => navigate('/diary')}
            >
              <PenLine size={20} />
              Get Started
            </button>
            <div className="auth-actions">
              <a className="auth-button auth-button-secondary" href={buildAuthUrl('login')}>
                Login
              </a>
              <a className="auth-button auth-button-primary" href={buildAuthUrl('register')}>
                Register
              </a>
            </div>
          </div>
        </div>
      </header>
    </div>
  );
};

export default LandingPage;
