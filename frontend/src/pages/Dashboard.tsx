import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export function Dashboard() {
  const { user, isGuest, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get('/api/dashboard');
        setDashboardData(response.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '30px' 
      }}>
        <h1 style={{ fontSize: '28px', color: '#333' }}>
          {isGuest ? 'Guest Dashboard' : 'Dashboard'}
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {user?.picture && (
              <img 
                src={user.picture} 
                alt="Profile" 
                style={{ width: '40px', height: '40px', borderRadius: '50%' }}
              />
            )}
            <span style={{ fontSize: '14px', color: '#666' }}>
              {user?.email}
            </span>
            {isGuest && (
              <span style={{
                padding: '4px 8px',
                background: '#f0f0f0',
                borderRadius: '4px',
                fontSize: '12px',
                color: '#666'
              }}>
                Guest
              </span>
            )}
          </div>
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
      </div>

      {dashboardData && (
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          marginBottom: '20px'
        }}>
          <h2 style={{ fontSize: '20px', marginBottom: '16px', color: '#333' }}>
            {dashboardData.message}
          </h2>
          <div style={{ marginBottom: '16px' }}>
            <strong>User ID:</strong> {dashboardData.user?.userId}
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>Email:</strong> {dashboardData.user?.email}
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>Guest Status:</strong> {dashboardData.user?.isGuest ? 'Yes' : 'No'}
          </div>
          <div>
            <strong>Available Features:</strong>
            <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
              {dashboardData.features?.map((feature: string, index: number) => (
                <li key={index} style={{ marginBottom: '4px' }}>{feature}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {isGuest && (
        <div style={{
          background: '#fff3cd',
          border: '1px solid #ffc107',
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#856404' }}>
            Limited Access
          </h3>
          <p style={{ fontSize: '14px', color: '#856404', marginBottom: '12px' }}>
            You are currently browsing as a guest. Some features are restricted.
            Sign in with Google to access all features.
          </p>
          <button
            onClick={() => window.location.href = '/login'}
            style={{
              padding: '8px 16px',
              background: '#ffc107',
              color: '#333',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Sign In with Google
          </button>
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px'
      }}>
        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}>
          <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#333' }}>
            Quick Actions
          </h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '8px' }}>
              <a href="#" style={{ color: '#4d6a10', textDecoration: 'none' }}>
                View Memberships
              </a>
            </li>
            <li style={{ marginBottom: '8px' }}>
              <a href="#" style={{ color: '#4d6a10', textDecoration: 'none' }}>
                Manage Payments
              </a>
            </li>
            <li style={{ marginBottom: '8px' }}>
              <a href="#" style={{ color: '#4d6a10', textDecoration: 'none' }}>
                Check Attendance
              </a>
            </li>
          </ul>
        </div>

        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}>
          <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#333' }}>
            Recent Activity
          </h3>
          <p style={{ fontSize: '14px', color: '#666' }}>
            No recent activity to display.
          </p>
        </div>
      </div>
    </div>
  );
}
