import { useState, useEffect, useRef } from 'react';
import { Bell, Check, X, Package } from 'lucide-react';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';
import useSocket from '../hooks/useSocket';
import toast from 'react-hot-toast';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState({});
  const { user } = useAuth();
  const socket = useSocket();
  const wrapperRef = useRef(null);

  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch {}
  };

  useEffect(() => {
    if (user?.role !== 'admin') return;
    loadNotifications();
  }, [user]);

  useEffect(() => {
    if (!socket || user?.role !== 'admin') return;

    socket.on('nouvelle_notification', (notif) => {
      setNotifications(prev => [notif, ...prev]);
      toast.custom((t) => (
        <div style={{
          background: '#1a2744', color: '#fff',
          padding: '0.75rem 1rem', borderRadius: 10,
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
          maxWidth: 380, fontSize: '0.875rem',
          borderLeft: '3px solid #c9a84c',
          opacity: t.visible ? 1 : 0,
          transition: 'opacity 0.2s',
        }}>
          <Bell size={18} color="#c9a84c" style={{ flexShrink: 0 }} />
          <div>
            <p style={{ fontWeight: 700, marginBottom: 2 }}>Nouvelle notification</p>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem' }}>
              {notif.message}
            </p>
          </div>
        </div>
      ), { duration: 5000, position: 'top-right' });
    });

    socket.on('emprunt_valide', (data) => {
      toast[data.decision === 'accepte' ? 'success' : 'error'](data.message, { duration: 5000 });
    });

    socket.on('mouvement_valide', (data) => {
      toast[data.decision === 'accepte' ? 'success' : 'error'](data.message, { duration: 5000 });
    });

    return () => {
      socket.off('nouvelle_notification');
      socket.off('emprunt_valide');
      socket.off('mouvement_valide');
    };
  }, [socket, user]);

  useEffect(() => {
    const handleClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // ── Validation — détecte automatiquement emprunt ou mouvement ──
  const handleValider = async (notif, decision) => {
    if (!notif.emprunt_id && !notif.mouvement_id) {
      toast.error('Cette notification ne peut pas être validée');
      return;
    }

    setLoading(prev => ({ ...prev, [notif.id]: decision }));
    try {
      const endpoint = notif.mouvement_id
        ? `/mouvements/${notif.mouvement_id}/valider`
        : `/emprunts/${notif.emprunt_id}/valider`;

      await api.put(endpoint, { decision });
      setNotifications(prev => prev.filter(n => n.id !== notif.id));
      toast.success(decision === 'accepte' ? 'Demande acceptée ✅' : 'Demande refusée ❌');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(prev => ({ ...prev, [notif.id]: null }));
    }
  };

  const marquerLuSeulement = async (notifId) => {
    try {
      await api.put(`/notifications/${notifId}/lu`);
      setNotifications(prev => prev.filter(n => n.id !== notifId));
    } catch {}
  };

  if (user?.role !== 'admin') return null;

  const count = notifications.length;

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          position: 'relative',
          background: open ? 'var(--surface-2)' : 'none',
          border: '1px solid',
          borderColor: open ? 'var(--border)' : 'transparent',
          borderRadius: 8, padding: '0.4rem',
          cursor: 'pointer', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          color: count > 0 ? 'var(--or)' : 'var(--text-secondary)',
          transition: 'all 0.18s',
        }}
      >
        <Bell size={20} />
        {count > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4,
            background: '#c0392b', color: '#fff',
            fontSize: '0.65rem', fontWeight: 700,
            width: 18, height: 18, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--surface)',
            animation: 'pulse 2s infinite',
          }}>
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 10px)',
          right: 0, zIndex: 300,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          boxShadow: '0 8px 24px rgba(26,39,68,0.14)',
          width: 380,
          animation: 'slideUp 0.15s ease',
        }}>
          <div style={{
            padding: '1rem 1.25rem 0.75rem',
            borderBottom: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bell size={16} color="var(--or)" />
              <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                Notifications
              </span>
            </div>
            {count > 0 && (
              <span style={{
                fontSize: '0.72rem', background: 'var(--danger-bg)',
                color: 'var(--danger)', padding: '2px 8px',
                borderRadius: 10, fontWeight: 600,
              }}>
                {count}
              </span>
            )}
          </div>

          <div style={{ maxHeight: 420, overflowY: 'auto' }}>
            {count === 0 ? (
              <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Bell size={32} style={{ opacity: 0.2, marginBottom: '0.75rem' }} />
                <p style={{ fontSize: '0.875rem' }}>Aucune notification</p>
              </div>
            ) : (
              notifications.map(notif => {
                const isValidable = !!(notif.emprunt_id || notif.mouvement_id);
                return (
                  <div key={notif.id} style={{
                    padding: '1rem 1.25rem',
                    borderBottom: '1px solid var(--surface-2)',
                    background: isValidable ? 'var(--or-pale)' : 'var(--surface)',
                  }}>
                    <div style={{ display: 'flex', gap: '0.6rem', marginBottom: isValidable ? '0.75rem' : 0 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                        background: 'var(--info-bg)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Package size={16} color="var(--info)" />
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{
                          fontSize: '0.83rem', fontWeight: 600,
                          color: 'var(--text-primary)', marginBottom: 2, lineHeight: 1.4,
                        }}>
                          {notif.message}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {notif.from_prenom} {notif.from_nom}
                          {' · '}
                          {new Date(notif.created_at).toLocaleString('fr-FR', {
                            day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>

                    {isValidable ? (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => handleValider(notif, 'accepte')}
                          disabled={!!loading[notif.id]}
                          style={{
                            flex: 1, padding: '0.45rem',
                            background: 'var(--success-bg)', color: 'var(--success)',
                            border: '1px solid #b7dfc9', borderRadius: 6,
                            fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem',
                            opacity: loading[notif.id] ? 0.6 : 1,
                          }}
                        >
                          <Check size={14} />
                          {loading[notif.id] === 'accepte' ? 'En cours...' : 'Accepter'}
                        </button>
                        <button
                          onClick={() => handleValider(notif, 'annule')}
                          disabled={!!loading[notif.id]}
                          style={{
                            flex: 1, padding: '0.45rem',
                            background: 'var(--danger-bg)', color: 'var(--danger)',
                            border: '1px solid #f5c0bc', borderRadius: 6,
                            fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem',
                            opacity: loading[notif.id] ? 0.6 : 1,
                          }}
                        >
                          <X size={14} />
                          {loading[notif.id] === 'annule' ? 'En cours...' : 'Refuser'}
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => marquerLuSeulement(notif.id)}
                        style={{
                          fontSize: '0.75rem', color: 'var(--text-muted)',
                          background: 'none', border: 'none',
                          cursor: 'pointer', textDecoration: 'underline',
                          padding: 0,
                        }}
                      >
                        Marquer comme lu
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div style={{ padding: '0.6rem 1.25rem', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Les emprunts et mouvements refusés sont annulés automatiquement
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;