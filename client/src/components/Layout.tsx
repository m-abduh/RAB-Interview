import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div>
      <nav className="nav">
        <div className="container nav-inner">
          <Link to="/projects" className="brand">RAB<span>App</span></Link>
          <div className="nav-right">
            <span>{user?.name}</span>
            <button className="btn btn-ghost btn-sm" onClick={onLogout}>Logout</button>
          </div>
        </div>
      </nav>
      <main className="container">{children}</main>
    </div>
  );
}
