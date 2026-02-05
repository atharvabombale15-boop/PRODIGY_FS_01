import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get('/user/profile');
        setProfile(data.user);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load profile');
      }
    };
    loadProfile();
  }, []);

  return (
    <div className="card">
      <h1>Dashboard</h1>
      <p className="muted">Protected route. Requires a valid access token.</p>

      {error && <div className="error">{error}</div>}
      {profile ? (
        <div className="details">
          <div><span>Name:</span> {profile.name}</div>
          <div><span>Email:</span> {profile.email}</div>
          <div><span>Role:</span> {profile.role}</div>
        </div>
      ) : (
        <div className="muted">Loading profile...</div>
      )}

      {user && (
        <div className="note">
          Signed in as <strong>{user.email}</strong>. Your refresh token is stored securely in an HttpOnly cookie.
        </div>
      )}
    </div>
  );
};

export default Dashboard;
