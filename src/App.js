import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Dashboard } from './components/Dashboard';
import './App.css';

// Google Success Component
const GoogleSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const handleGoogleSuccess = async () => {
      try {
        const urlParams = new URLSearchParams(location.search);
        const token = urlParams.get('token');
        const refresh = urlParams.get('refresh');
        const userDataParam = urlParams.get('user');
        
        if (token && refresh) {
          // Save tokens
          localStorage.setItem('accessToken', token);
          localStorage.setItem('refreshToken', refresh);
          
          // If user data is provided in URL, use it
          if (userDataParam) {
            try {
              const userData = JSON.parse(decodeURIComponent(userDataParam));
              localStorage.setItem('userData', JSON.stringify(userData));
            } catch (error) {
              console.error('Failed to parse user data:', error);
            }
          }
          
          console.log('✅ Google OAuth successful!');
          setStatus('success');
          
          // Fetch user profile to get complete user data
          try {
            await refreshUser();
          } catch (error) {
            console.error('Failed to fetch user profile:', error);
          }
          
          // Wait a moment then redirect
          setTimeout(() => {
            navigate('/dashboard', { replace: true });
          }, 1500);
          
        } else {
          console.error('❌ No tokens received');
          setStatus('error');
          setTimeout(() => {
            navigate('/login?error=no_tokens', { replace: true });
          }, 2000);
        }
      } catch (error) {
        console.error('❌ Error processing tokens:', error);
        setStatus('error');
        setTimeout(() => {
          navigate('/login?error=token_processing_failed', { replace: true });
        }, 2000);
      }
    };

    if (location.search) {
      handleGoogleSuccess();
    }
  }, [location.search, navigate, refreshUser]);

  return (
    <div style={{ 
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <div style={{
        textAlign: 'center',
        padding: '2rem',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        maxWidth: '400px',
        width: '90%'
      }}>
        {status === 'loading' && (
          <>
            <div style={{
              width: '64px',
              height: '64px',
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #667eea',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 1rem'
            }}></div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Processing Google Login...
            </h2>
            <p style={{ color: '#6b7280' }}>
              Please wait while we complete your authentication
            </p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div style={{ color: '#10b981', marginBottom: '1rem' }}>
              <svg style={{ width: '64px', height: '64px', margin: '0 auto' }} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Login Successful! 🎉
            </h2>
            <p style={{ color: '#6b7280' }}>
              Redirecting to dashboard...
            </p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <div style={{ color: '#ef4444', marginBottom: '1rem' }}>
              <svg style={{ width: '64px', height: '64px', margin: '0 auto' }} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Authentication Failed
            </h2>
            <p style={{ color: '#6b7280' }}>
              Redirecting back to login...
            </p>
          </>
        )}
      </div>
    </div>
  );
};

const Login = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();


  // Handle URL parameters for Google OAuth errors
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const error = urlParams.get('error');
    const message = urlParams.get('message');
    const token = urlParams.get('token');
    
    if (error === 'google_auth_failed') {
      const errorMessage = message ? decodeURIComponent(message) : 'Google authentication failed. Please try again.';
      setError(errorMessage);
    } else if (error === 'no_tokens') {
      setError('No authentication tokens received. Please try again.');
    } else if (error === 'token_processing_failed') {
      setError('Failed to process authentication tokens. Please try again.');
    } else if (token) {
      // Handle successful Google auth with token
      localStorage.setItem('accessToken', token);
      navigate('/dashboard', { replace: true });
    }
  }, [location.search, navigate]);


  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError('');

    try {
      await googleLogin();
    } catch (error) {
      setError(error.response?.data?.message || 'Google login failed');
      setIsLoading(false);
    }
  };


  return (
    <div className="App">
      <div className="login-container">
        <div className="login-card">
          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">Sign in to your account</p>
          
          {error && <div className="error-message">{error}</div>}
          
          <button 
            className="google-login-btn"
            onClick={handleGoogleLogin}
            disabled={isLoading}
          >
            <svg 
              className="google-icon" 
              width="20" 
              height="20" 
              viewBox="0 0 24 24"
            >
              <path 
                fill="#4285F4" 
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path 
                fill="#34A853" 
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path 
                fill="#FBBC05" 
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path 
                fill="#EA4335" 
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            {isLoading ? 'Signing in...' : 'Continue with Google'}
          </button>
          
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/auth/google/success" element={<GoogleSuccess />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
