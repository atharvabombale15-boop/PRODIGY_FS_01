import { Link } from 'react-router-dom';

const Unauthorized = () => (
  <div className="card">
    <h1>Unauthorized</h1>
    <p className="muted">You do not have permission to access this page.</p>
    <Link to="/dashboard" className="link">Go back to dashboard</Link>
  </div>
);

export default Unauthorized;
