import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { LogOut, User } from 'lucide-react';
import api from '../api/axios';
import SearchBar from './SearchBar';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await api.post('/auth/logout');
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-left" style={{
        flex: 1, display: 'flex',
        alignItems: 'center', gap: '1rem'
      }}>
        <h3 style={{ whiteSpace: 'nowrap' }}>Don Bosco — Stock</h3>
        <SearchBar />
      </div>
      <div className="navbar-right">
        <NotificationBell />
        <span className="user-info">
          <User size={16} />
          {user?.prenom} {user?.nom}
          <span style={{
            fontSize: '0.72rem',
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 10, padding: '1px 8px',
            color: 'var(--text-muted)',
          }}>
            {user?.role}
          </span>
        </span>
        <button onClick={handleLogout} className="btn-logout">
          <LogOut size={16} />
          Déconnexion
        </button>
      </div>
    </header>
  );
};

export default Navbar;