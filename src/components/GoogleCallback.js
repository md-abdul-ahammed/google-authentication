import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient } from '../services/api';

export const GoogleCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    const handleGoogleCallback = async () => {
      try {
        const code = searchParams.get('code');
        const error = searchParams.get('error');
        const state = searchParams.get('state');
        const storedState = localStorage.getItem('oauth_state');

        if (error) {
          setError(`Google OAuth error: ${error}`);
          return;
        }

        // Verify state parameter for security
        if (state !== storedState) {
          setError('Invalid state parameter. Possible CSRF attack.');
          return;
        }

        if (code) {
          // Send the authorization code to backend to complete OAuth
          try {
            const response = await apiClient.handleGoogleCallback(code);
            const { accessToken, refreshToken } = response.data;
            
            // Store tokens and redirect to dashboard
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            localStorage.removeItem('oauth_state'); // Clean up
            window.location.href = '/dashboard';
          } catch (error) {
            console.error('Backend callback error:', error);
            console.error('Error response:', error.response?.data);
            console.error('Error status:', error.response?.status);
            setError(`Failed to complete Google authentication: ${error.response?.data?.message || error.message}`);
          }
        } else {
          setError('No authorization code received from Google');
        }
      } catch (error) {
        console.error('Google callback error:', error);
        setError('Failed to complete Google authentication');
      }
    };

    handleGoogleCallback();
  }, [searchParams, navigate]);

  if (error) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        padding: '20px'
      }}>
        <h2>Authentication Error</h2>
        <p style={{ color: '#c33', marginBottom: '20px' }}>{error}</p>
        <button 
          onClick={() => navigate('/login')}
          style={{
            padding: '10px 20px',
            backgroundColor: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      fontSize: '18px',
      color: '#666'
    }}>
      Completing Google authentication...
    </div>
  );
};
