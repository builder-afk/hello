import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export function Profile() {
  const { user, logout } = useAuth();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const response = await api.get('/api/profile');
        setProfileData(response.data);
      } catch (error) {
        console.error('Failed to fetch profile data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '30px' 
      }}>
        <h1 style={{ fontSize: '28px', color: '#333' }}>
          Profile
        </h1>
        <button
          onClick={logout}
          style={{
            padding: '8px 16px',
            background: '#ff4444',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Logout
        </button>
      </div>

      {profileData && (
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          marginBottom: '20px'
        }}>
          <h2 style={{ fontSize: '20px', marginBottom: '16px', color: '#333' }}>
            {profileData.message}
          </h2>
        </div>
      )}

      <div style={{
        background: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
          {user?.picture && (
            <img 
              src={user.picture} 
              alt="Profile" 
              style={{ 
                width: '80px', 
                height: '80px', 
                borderRadius: '50%',
                marginRight: '20px'
              }}
            />
          )}
          <div>
            <h2 style={{ fontSize: '24px', marginBottom: '8px', color: '#333' }}>
              {user?.name || 'User'}
            </h2>
            <p style={{ fontSize: '14px', color: '#666' }}>
              {user?.email}
            </p>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #eee', paddingTop: '20px' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>
              User ID
            </label>
            <p style={{ fontSize: '14px', color: '#666' }}>{user?.id}</p>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>
              Email
            </label>
            <p style={{ fontSize: '14px', color: '#666' }}>{user?.email}</p>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>
              Account Type
            </label>
            <span style={{
              padding: '4px 12px',
              background: user?.isGuest ? '#f0f0f0' : '#d4edda',
              borderRadius: '4px',
              fontSize: '12px',
              color: user?.isGuest ? '#666' : '#155724'
            }}>
              {user?.isGuest ? 'Guest' : 'Authenticated'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
