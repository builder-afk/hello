import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export function Public() {
  const { user, isAuthenticated, isGuest } = useAuth();
  const [publicData, setPublicData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const response = await api.get('/api/public');
        setPublicData(response.data);
      } catch (error) {
        console.error('Failed to fetch public data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPublicData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '32px', marginBottom: '20px', color: '#333' }}>
        Public Page
      </h1>

      {publicData && (
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          marginBottom: '20px'
        }}>
          <h2 style={{ fontSize: '20px', marginBottom: '16px', color: '#333' }}>
            {publicData.message}
          </h2>
          <div style={{ marginBottom: '16px' }}>
            <strong>User ID:</strong> {publicData.user?.userId}
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>Email:</strong> {publicData.user?.email}
          </div>
          <div>
            <strong>Guest Status:</strong> {publicData.user?.isGuest ? 'Yes' : 'No'}
          </div>
        </div>
      )}

      <div style={{
        background: '#f5f5f5',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '20px'
      }}>
        <h2 style={{ fontSize: '24px', marginBottom: '12px', color: '#333' }}>
          About Petalyx
        </h2>
        <p style={{ fontSize: '16px', lineHeight: '1.6', color: '#666' }}>
          Petalyx is the all-in-one gym management software to handle memberships, 
          payments, renewals, automated WhatsApp reminders, attendance, and trainer 
          management in one platform.
        </p>
      </div>

      {isAuthenticated ? (
        <div style={{
          background: '#d4edda',
          border: '1px solid #c3e6cb',
          padding: '16px',
          borderRadius: '8px'
        }}>
          <p style={{ fontSize: '14px', color: '#155724' }}>
            You are logged in as <strong>{user?.email}</strong>. 
            <a href="/dashboard" style={{ color: '#155724', textDecoration: 'underline', marginLeft: '8px' }}>
              Go to Dashboard
            </a>
          </p>
        </div>
      ) : isGuest ? (
        <div style={{
          background: '#fff3cd',
          border: '1px solid #ffc107',
          padding: '16px',
          borderRadius: '8px'
        }}>
          <p style={{ fontSize: '14px', color: '#856404' }}>
            You are browsing as a guest. 
            <a href="/login" style={{ color: '#856404', textDecoration: 'underline', marginLeft: '8px' }}>
              Sign in for full access
            </a>
          </p>
        </div>
      ) : (
        <div style={{
          background: '#d1ecf1',
          border: '1px solid #bee5eb',
          padding: '16px',
          borderRadius: '8px'
        }}>
          <p style={{ fontSize: '14px', color: '#0c5460' }}>
            You are not logged in. 
            <a href="/login" style={{ color: '#0c5460', textDecoration: 'underline', marginLeft: '8px' }}>
              Sign in or continue as guest
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
