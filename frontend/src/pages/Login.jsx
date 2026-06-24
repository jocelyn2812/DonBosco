import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lock, Mail, Package } from 'lucide-react';

const Login = () => {
  const [form, setForm] = useState({ email: '', mot_de_passe: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.user, res.data.token);
      toast.success(`Bienvenue, ${res.data.user.prenom} !`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Email ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    toast.success('Si ce compte existe, un email de réinitialisation a été envoyé.');
    setShowForgot(false);
    setForgotEmail('');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: `
        radial-gradient(ellipse at 20% 50%, rgba(201,168,76,0.12) 0%, transparent 55%),
        radial-gradient(ellipse at 80% 20%, rgba(255,255,255,0.04) 0%, transparent 50%),
        linear-gradient(135deg, #0d1628 0%, #1a2744 40%, #1e3060 70%, #0d1628 100%)
      `,
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* Motif géométrique fond */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `
          linear-gradient(rgba(201,168,76,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(201,168,76,0.04) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
        pointerEvents: 'none',
      }} />

      {/* Cercles décoratifs */}
      <div style={{
        position: 'absolute', top: '-120px', right: '-120px',
        width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(201,168,76,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '-80px', left: '-80px',
        width: 300, height: 300, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(29,95,168,0.12) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Header */}
      <header style={{
        padding: '1.25rem 2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: 'rgba(201,168,76,0.15)',
          border: '1px solid rgba(201,168,76,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Package size={18} color="#c9a84c" />
        </div>
        <div>
          <p style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.2 }}>
            Oratorio Don Bosco
          </p>
          <p style={{ color: 'rgba(201,168,76,0.8)', fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Fianarantsoa
          </p>
        </div>
      </header>

      {/* Contenu principal */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>

          {/* Titre */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{
              width: 64, height: 64, borderRadius: 16,
              background: 'linear-gradient(135deg, rgba(201,168,76,0.2), rgba(201,168,76,0.05))',
              border: '1px solid rgba(201,168,76,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 1rem',
              backdropFilter: 'blur(8px)',
            }}>
              <Lock size={28} color="#c9a84c" />
            </div>
            <h1 style={{
              color: '#ffffff', fontSize: '1.5rem',
              fontWeight: 800, letterSpacing: '-0.02em',
              marginBottom: '0.4rem',
            }}>
              Connexion
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem' }}>
              Système de gestion de stock
            </p>
          </div>

          {/* Carte login */}
          {!showForgot ? (
            <div style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 16,
              padding: '2rem',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 24px 48px rgba(0,0,0,0.3)',
            }}>
              <form onSubmit={handleSubmit}>

                {/* Email */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{
                    display: 'block', fontSize: '0.78rem',
                    fontWeight: 600, color: 'rgba(255,255,255,0.6)',
                    textTransform: 'uppercase', letterSpacing: '0.08em',
                    marginBottom: '0.5rem',
                  }}>
                    Adresse email
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail
                      size={16}
                      color="rgba(255,255,255,0.3)"
                      style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      placeholder="votre@email.mg"
                      required
                      style={{
                        width: '100%', padding: '0.7rem 0.9rem 0.7rem 2.5rem',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: 8, color: '#ffffff',
                        fontSize: '0.9rem', outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color 0.18s',
                      }}
                      onFocus={e => e.target.style.borderColor = 'rgba(201,168,76,0.6)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'}
                    />
                  </div>
                </div>

                {/* Mot de passe */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{
                    display: 'block', fontSize: '0.78rem',
                    fontWeight: 600, color: 'rgba(255,255,255,0.6)',
                    textTransform: 'uppercase', letterSpacing: '0.08em',
                    marginBottom: '0.5rem',
                  }}>
                    Mot de passe
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock
                      size={16}
                      color="rgba(255,255,255,0.3)"
                      style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={form.mot_de_passe}
                      onChange={e => setForm({ ...form, mot_de_passe: e.target.value })}
                      placeholder="••••••••"
                      required
                      style={{
                        width: '100%', padding: '0.7rem 2.8rem 0.7rem 2.5rem',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: 8, color: '#ffffff',
                        fontSize: '0.9rem', outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color 0.18s',
                      }}
                      onFocus={e => e.target.style.borderColor = 'rgba(201,168,76,0.6)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: 'absolute', right: 12, top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none', border: 'none',
                        cursor: 'pointer', padding: 4,
                        color: 'rgba(255,255,255,0.35)',
                      }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Bouton connexion */}
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%', padding: '0.8rem',
                    background: loading
                      ? 'rgba(201,168,76,0.4)'
                      : 'linear-gradient(135deg, #c9a84c, #e8c97a)',
                    border: 'none', borderRadius: 8,
                    color: '#1a2744', fontWeight: 700,
                    fontSize: '0.95rem', cursor: loading ? 'not-allowed' : 'pointer',
                    transition: 'opacity 0.18s, transform 0.18s',
                    letterSpacing: '0.02em',
                  }}
                  onMouseEnter={e => { if (!loading) e.target.style.opacity = '0.9'; }}
                  onMouseLeave={e => { e.target.style.opacity = '1'; }}
                >
                  {loading ? 'Connexion...' : 'Se connecter'}
                </button>

                {/* Mot de passe oublié */}
                <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowForgot(true)}
                    style={{
                      background: 'none', border: 'none',
                      color: 'rgba(201,168,76,0.7)', fontSize: '0.83rem',
                      cursor: 'pointer', textDecoration: 'underline',
                      textUnderlineOffset: 3,
                    }}
                  >
                    Mot de passe oublié ?
                  </button>
                </div>

              </form>
            </div>

          ) : (
            /* Formulaire mot de passe oublié */
            <div style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 16, padding: '2rem',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 24px 48px rgba(0,0,0,0.3)',
            }}>
              <h3 style={{
                color: '#fff', fontSize: '1.1rem',
                fontWeight: 700, marginBottom: '0.5rem',
              }}>
                Réinitialiser le mot de passe
              </h3>
              <p style={{
                color: 'rgba(255,255,255,0.45)', fontSize: '0.83rem',
                marginBottom: '1.5rem', lineHeight: 1.6,
              }}>
                Entrez votre adresse email. Si un compte existe, vous recevrez un lien de réinitialisation.
              </p>

              <form onSubmit={handleForgot}>
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ position: 'relative' }}>
                    <Mail
                      size={16}
                      color="rgba(255,255,255,0.3)"
                      style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={e => setForgotEmail(e.target.value)}
                      placeholder="votre@email.mg"
                      required
                      style={{
                        width: '100%', padding: '0.7rem 0.9rem 0.7rem 2.5rem',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: 8, color: '#ffffff',
                        fontSize: '0.9rem', outline: 'none',
                        boxSizing: 'border-box',
                      }}
                      onFocus={e => e.target.style.borderColor = 'rgba(201,168,76,0.6)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowForgot(false)}
                    style={{
                      flex: 1, padding: '0.7rem',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 8, color: 'rgba(255,255,255,0.7)',
                      fontSize: '0.875rem', cursor: 'pointer',
                    }}
                  >
                    Retour
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 2, padding: '0.7rem',
                      background: 'linear-gradient(135deg, #c9a84c, #e8c97a)',
                      border: 'none', borderRadius: 8,
                      color: '#1a2744', fontWeight: 700,
                      fontSize: '0.875rem', cursor: 'pointer',
                    }}
                  >
                    Envoyer le lien
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Badges rôles */}
          <div style={{
            display: 'flex', justifyContent: 'center',
            gap: '0.5rem', marginTop: '1.5rem', flexWrap: 'wrap',
          }}>
            {['Administrateur', 'Responsable', 'Consultant'].map(role => (
              <span key={role} style={{
                fontSize: '0.72rem', fontWeight: 500,
                color: 'rgba(255,255,255,0.35)',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 20, padding: '3px 10px',
              }}>
                {role}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        padding: '1rem 2rem',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.5rem',
        position: 'relative',
        zIndex: 1,
      }}>
        <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.75rem' }}>
          © {new Date().getFullYear()} Oratorio Don Bosco — Fianarantsoa, Madagascar
        </p>
        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.72rem' }}>
          Système de gestion de stock v1.0 · Développé par RAMALALATIANA Jocelyn
        </p>
      </footer>

    </div>
  );
};

export default Login;