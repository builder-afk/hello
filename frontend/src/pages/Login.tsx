import { useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';

export function Login() {
  const { login, loginAsGuest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleGoogleSuccess = useCallback(
    async (credentialResponse: any) => {
      try {
        await login(credentialResponse.credential);
        navigate(from, { replace: true });
      } catch (error) {
        console.error('Google login failed:', error);
        alert('Login failed. Please try again.');
      }
    },
    [login, navigate, from]
  );

  const handleGoogleError = useCallback(() => {
    console.error('Google login failed');
    alert('Google login failed. Please try again.');
  }, []);

  const handleGuestLogin = useCallback(async () => {
    try {
      await loginAsGuest();
      navigate(from, { replace: true });
    } catch (error) {
      console.error('Guest login failed:', error);
      alert('Guest login failed. Please try again.');
    }
  }, [loginAsGuest, navigate, from]);

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh',
      padding: '20px',
      background: '#f5f5f5'
    }}>
      <div style={{
        background: 'white',
        padding: '40px',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        maxWidth: '400px',
        width: '100%'
      }}>
        <h1 style={{ 
          textAlign: 'center', 
          marginBottom: '30px',
          color: '#333',
          fontSize: '24px'
        }}>
          Welcome to Petalyx
        </h1>

        <div style={{ marginBottom: '20px' }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            useOneTap
            theme="outline"
            size="large"
            text="signin_with"
            shape="rectangular"
          />
        </div>

        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          margin: '20px 0' 
        }}>
          <div style={{ flex: 1, height: '1px', background: '#ddd' }} />
          <span style={{ padding: '0 10px', color: '#666', fontSize: '14px' }}>
            or
          </span>
          <div style={{ flex: 1, height: '1px', background: '#ddd' }} />
        </div>

        <button
          onClick={handleGuestLogin}
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid #ddd',
            borderRadius: '8px',
            background: 'white',
            color: '#333',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'background 0.2s',
          }}
          onMouseOver={(e) => e.currentTarget.style.background = '#f5f5f5'}
          onMouseOut={(e) => e.currentTarget.style.background = 'white'}
        >
          Continue as Guest
        </button>

        <p style={{ 
          textAlign: 'center', 
          marginTop: '20px', 
          fontSize: '12px', 
          color: '#666' 
        }}>
          Guest access has limited features. Sign in for full access.
        </p>
      </div>
    </div>
  );
}
