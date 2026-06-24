import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';
import StatCard from '../components/StatCard';
import { StockParDomaine, RepartitionEtats, Mouvements30j } from '../components/DashboardCharts';
import { Package, BookOpen, Wrench, AlertTriangle, ArrowLeftRight } from 'lucide-react';
import toast from 'react-hot-toast';

// ── Dashboard Consultant — vue restreinte ─────────────
const DashboardConsultant = () => {
  const [mesEmprunts, setMesEmprunts] = useState([]);
  const [mesMouvements, setMesMouvements] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    api.get('/emprunts').then(r =>
      setMesEmprunts(r.data.filter(e => e.user_id === user.id))
    ).catch(() => {});
    api.get('/mouvements').then(r =>
      setMesMouvements(r.data.filter(m => m.user_id === user.id))
    ).catch(() => {});
  }, [user]);

  const validationLabel = { en_attente: 'En attente', accepte: 'Accepté', annule: 'Refusé' };
  const validationColor = { en_attente: 'yellow', accepte: 'green', annule: 'red' };

  return (
    <div className="page">
      <h2 style={{ marginBottom: '0.25rem' }}>Mon espace</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
        Bienvenue {user?.prenom} — vous pouvez faire des demandes d'emprunt et de mouvement.
      </p>

      {/* Accès autorisés — non cliquables */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card blue" style={{ cursor: 'default' }}>
          <div className="stat-icon"><BookOpen size={28} /></div>
          <div className="stat-info">
            <span className="stat-value">{mesEmprunts.length}</span>
            <span className="stat-title">Mes demandes d'emprunt</span>
          </div>
        </div>
        <div className="stat-card orange" style={{ cursor: 'default' }}>
          <div className="stat-icon"><ArrowLeftRight size={28} /></div>
          <div className="stat-info">
            <span className="stat-value">{mesMouvements.length}</span>
            <span className="stat-title">Mes demandes de mouvement</span>
          </div>
        </div>
      </div>

      {/* Bannière accès limité */}
      <div style={{
        background: 'var(--info-bg)', border: '1px solid #c3d8f5',
        borderRadius: 8, padding: '0.85rem 1.1rem',
        fontSize: '0.85rem', color: 'var(--info)',
        marginBottom: '1.5rem',
      }}>
        ℹ️ En tant que consultant, vous avez accès uniquement aux demandes d'emprunt
        et de mouvement. Toutes vos demandes sont soumises à validation par l'administrateur.
      </div>

      {/* Mes emprunts récents */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem' }}>
          Mes demandes d'emprunt
        </h3>
        {mesEmprunts.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Aucune demande pour le moment.
          </p>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Matériel</th><th>Quantité</th><th>Statut validation</th></tr>
            </thead>
            <tbody>
              {mesEmprunts.slice(0, 5).map(e => (
                <tr key={e.id}>
                  <td>{e.materiel}</td>
                  <td>{e.quantite}</td>
                  <td>
                    <span className={`badge badge-${validationColor[e.validation_statut]}`}>
                      {validationLabel[e.validation_statut]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Mes mouvements récents */}
      <div className="card">
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem' }}>
          Mes demandes de mouvement
        </h3>
        {mesMouvements.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Aucune demande pour le moment.
          </p>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Matériel</th><th>Type</th><th>Quantité</th><th>Statut validation</th></tr>
            </thead>
            <tbody>
              {mesMouvements.slice(0, 5).map(m => (
                <tr key={m.id}>
                  <td>{m.materiel}</td>
                  <td>{m.type}</td>
                  <td>{m.quantite}</td>
                  <td>
                    <span className={`badge badge-${validationColor[m.validation_statut]}`}>
                      {validationLabel[m.validation_statut]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// ── Dashboard Admin / Responsable — vue complète ──────
const DashboardComplet = () => {
  const [stats, setStats] = useState(null);
  const [alertes, setAlertes] = useState([]);
  const [activite, setActivite] = useState([]);
  const [graphiques, setGraphiques] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [s, a, act, g] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/alertes'),
          api.get('/dashboard/activite-recente'),
          api.get('/dashboard/graphiques'),
        ]);
        setStats(s.data);
        setAlertes(a.data);
        setActivite(act.data);
        setGraphiques(g.data);
      } catch {
        toast.error('Erreur chargement dashboard');
      }
    };
    fetchData();
  }, []);

  if (!stats) return <div className="loading">Chargement...</div>;

  const actionColor = { POST: 'badge-green', PUT: 'badge-orange', DELETE: 'badge-red', GET: 'badge-blue' };
  const actionIcon = { POST: '＋', PUT: '✎', DELETE: '✕', GET: '👁' };

  return (
    <div className="page">
      <h2 style={{ marginBottom: '0.25rem' }}>Tableau de bord</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
        Vue d'ensemble du stock — Oratorio Don Bosco
      </p>

      <div className="stats-grid">
        <StatCard title="Total matériels" value={stats.total_materiels} icon={Package} color="blue" to="/materiels" />
        <StatCard title="Emprunts en cours" value={stats.emprunts_en_cours} icon={BookOpen} color="orange" to="/emprunts" />
        <StatCard title="Maintenances actives" value={stats.maintenances_actives} icon={Wrench} color="red" to="/maintenances" />
        <StatCard title="Alertes stock" value={stats.alertes_stock} icon={AlertTriangle} color="yellow" to="/materiels" />
      </div>

      {graphiques && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <StockParDomaine data={graphiques.stockDomaine} />
          <RepartitionEtats data={graphiques.repartitionEtat} />
          <Mouvements30j data={graphiques.mouvements30j} />
        </div>
      )}

      <div className="dashboard-bottom">
        <div className="alertes-section">
          <h3><AlertTriangle size={15} style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />Stock faible</h3>
          {alertes.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', padding: '1rem 0' }}>
              Tous les stocks sont suffisants.
            </p>
          ) : (
            <table className="table" style={{ marginTop: '0.5rem' }}>
              <thead><tr><th>Référence</th><th>Nom</th><th>Domaine</th><th>Qté</th><th>Min</th></tr></thead>
              <tbody>
                {alertes.map(a => (
                  <tr key={a.id} className="alerte-row" style={{ cursor: 'pointer' }} onClick={() => navigate('/materiels')}>
                    <td><code>{a.reference}</code></td>
                    <td>{a.nom}</td>
                    <td>{a.domaine}</td>
                    <td className="text-danger">{a.quantite}</td>
                    <td>{a.quantite_min}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="activite-section">
          <h3>Activité récente</h3>
          {activite.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', padding: '1rem 0' }}>Aucune activité.</p>
          ) : (
            <ul className="activite-list">
              {activite.map(a => (
                <li key={a.id}>
                  <span className={`badge ${actionColor[a.action] || 'badge-gray'}`}>
                    {actionIcon[a.action] || '•'} {a.table_concernee}
                  </span>
                  <span className="activite-user">{a.prenom} {a.nom}</span>
                  <span className="activite-date">
                    {new Date(a.created_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

// ── Routeur selon rôle ─────────────────────────────────
const Dashboard = () => {
  const { user } = useAuth();
  if (user?.role === 'consultant') return <DashboardConsultant />;
  return <DashboardComplet />;
};

export default Dashboard;