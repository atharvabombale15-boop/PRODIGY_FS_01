import { useEffect, useState } from 'react';
import api from '../api/axios';

const Admin = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const { data } = await api.get('/admin/users');
        setUsers(data.users || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load users');
      }
    };
    loadUsers();
  }, []);

  return (
    <div className="card">
      <h1>Admin Panel</h1>
      <p className="muted">Admin-only route. Lists all users.</p>
      {error && <div className="error">{error}</div>}
      <div className="list">
        {users.map((u) => (
          <div className="list-item" key={u._id || u.id}>
            <div>{u.name}</div>
            <div className="muted">{u.email}</div>
            <div className="pill">{u.role}</div>
          </div>
        ))}
        {users.length === 0 && !error && <div className="muted">No users yet.</div>}
      </div>
    </div>
  );
};

export default Admin;
