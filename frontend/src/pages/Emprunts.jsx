import { useState, useEffect } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import useAuth from '../hooks/useAuth';
import useSocket from '../hooks/useSocket';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';

const Emprunts = () => {
  const [emprunts, setEmprunts] = useState([]);
  const [materiels, setMateriels] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    materiel_id: '', quantite: 1,
    date_retour_prevue: '', observations: ''
  });
  const { user } = useAuth();
  const socket = useSocket();

  const loadEmprunts = async () => {
    try {
      const res = await api.get('/emprunts');
      setEmprunts(res.data);
    } catch {
      toast.error('Erreur chargement emprunts');
    }
  };

  useEffect(() => {
    loadEmprunts();
    api.get('/materiels').then(r => setMateriels(r.data)).catch(() => {});
  }, []);

  // Rafraîchir la liste quand une validation arrive
  useEffect(() => {
    if (!socket) return;
    socket.on('emprunt_valide', () => loadEmprunts());
    return () => socket.off('emprunt_valide');
  }, [socket]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/emprunts', form);
      toast.success(
        user?.role === 'admin'
          ? 'Emprunt enregistré'
          : 'Demande envoyée — en attente de validation'
      );
      setShowModal(false);
      setForm({ materiel_id: '', quantite: 1, date_retour_prevue: '', observations: '' });
      loadEmprunts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const handleRetour = async (id) => {
    if (!confirm('Confirmer le retour ?')) return;
    try {
      await api.put(`/emprunts/${id}/retour`, {});
      toast.success('Retour enregistré');
      loadEmprunts();
    } catch {
      toast.error('Erreur retour');
    }
  };

  // ── Labels et couleurs ──────────────────────────────

  const statutLabel = {
    en_cours: 'En cours',
    retourne: 'Retourné',
    en_retard: 'En retard',
  };

  const statutColor = {
    en_cours: 'orange',
    retourne: 'green',
    en_retard: 'red',
  };

  const validationLabel = {
    en_attente: 'En attente',
    accepte: 'Accepté',
    annule: 'Refusé',
  };

  const validationColor = {
    en_attente: 'yellow',
    accepte: 'green',
    annule: 'red',
  };

  const validationIcon = {
    en_attente: '⏳',
    accepte: '✅',
    annule: '❌',
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Emprunts</h2>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} />
          {user?.role === 'admin' ? 'Nouvel emprunt' : 'Faire une demande'}
        </button>
      </div>

      {/* Info pour non-admin */}
      {user?.role !== 'admin' && (
        <div style={{
          background: 'var(--info-bg)',
          border: '1px solid #c3d8f5',
          borderRadius: 8,
          padding: '0.75rem 1rem',
          fontSize: '0.85rem',
          color: 'var(--info)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          ℹ️ Les demandes d'emprunt sont soumises à validation par l'administrateur.
          Le stock est réservé uniquement après acceptation.
        </div>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Matériel</th>
            <th>Référence</th>
            <th>Demandeur</th>
            <th>Quantité</th>
            <th>Date emprunt</th>
            <th>Retour prévu</th>
            <th>Validation</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {emprunts.length === 0 ? (
            <tr>
              <td colSpan="9" style={{
                textAlign: 'center',
                color: 'var(--text-muted)',
                padding: '2rem'
              }}>
                Aucun emprunt enregistré
              </td>
            </tr>
          ) : emprunts.map(e => (
            <tr key={e.id}>
              <td>{e.materiel}</td>
              <td><code>{e.reference}</code></td>
              <td>{e.user_prenom} {e.user_nom}</td>
              <td>{e.quantite}</td>
              <td>{new Date(e.date_emprunt).toLocaleDateString('fr-FR')}</td>
              <td>{new Date(e.date_retour_prevue).toLocaleDateString('fr-FR')}</td>

              {/* Colonne validation */}
              <td>
                <span className={`badge badge-${validationColor[e.validation_statut] || 'gray'}`}>
                  {validationIcon[e.validation_statut]}{' '}
                  {validationLabel[e.validation_statut] || e.validation_statut}
                </span>
              </td>

              {/* Colonne statut — masqué si en attente */}
              <td>
                {e.validation_statut === 'en_attente' ? (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>
                ) : e.validation_statut === 'annule' ? (
                  <span className="badge badge-red">Annulé</span>
                ) : (
                  <span className={`badge badge-${statutColor[e.statut]}`}>
                    {statutLabel[e.statut] || e.statut}
                  </span>
                )}
              </td>

              {/* Actions */}
              <td>
                {/* Retour — seulement si accepté et en cours */}
                {e.validation_statut === 'accepte' && e.statut === 'en_cours' && (
                  <button
                    onClick={() => handleRetour(e.id)}
                    className="btn-small"
                  >
                    Retour
                  </button>
                )}

                {/* En attente — message pour non-admin */}
                {e.validation_statut === 'en_attente' && user?.role !== 'admin' && (
                  <span style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    fontStyle: 'italic'
                  }}>
                    En attente admin
                  </span>
                )}

                {/* Admin — boutons valider directement depuis la table */}
                {e.validation_statut === 'en_attente' && user?.role === 'admin' && (
                  <div style={{ display: 'flex', gap: '0.3rem' }}>
                    <button
                      onClick={async () => {
                        try {
                          await api.put(`/emprunts/${e.id}/valider`, { decision: 'accepte' });
                          toast.success('Emprunt accepté ✅');
                          loadEmprunts();
                        } catch (err) {
                          toast.error(err.response?.data?.message || 'Erreur');
                        }
                      }}
                      className="btn-small green"
                    >
                      ✓
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          await api.put(`/emprunts/${e.id}/valider`, { decision: 'annule' });
                          toast.success('Emprunt refusé ❌');
                          loadEmprunts();
                        } catch (err) {
                          toast.error(err.response?.data?.message || 'Erreur');
                        }
                      }}
                      style={{
                        fontSize: '0.78rem', fontWeight: 600,
                        padding: '0.3rem 0.7rem',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--danger-bg)',
                        color: 'var(--danger)',
                        border: '1px solid #f5c0bc',
                        cursor: 'pointer',
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal nouvelle demande */}
      {showModal && (
        <Modal
          title={user?.role === 'admin' ? 'Nouvel emprunt' : 'Demande d\'emprunt'}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSubmit} className="form">

            {user?.role !== 'admin' && (
              <div style={{
                background: 'var(--warning-bg)',
                border: '1px solid #fde68a',
                borderRadius: 6,
                padding: '0.6rem 0.85rem',
                fontSize: '0.8rem',
                color: 'var(--warning)',
              }}>
                ⚠️ Votre demande sera soumise à l'administrateur pour validation.
              </div>
            )}

            <div className="form-group">
              <label>Matériel *</label>
              <select
                value={form.materiel_id}
                onChange={e => setForm({ ...form, materiel_id: e.target.value })}
                required
              >
                <option value="">Sélectionner</option>
                {materiels
                  .filter(m => m.quantite > 0 && m.etat !== 'hors_service')
                  .map(m => (
                    <option key={m.id} value={m.id}>
                      {m.nom} ({m.reference}) — Stock : {m.quantite}
                    </option>
                  ))
                }
              </select>
            </div>

            <div className="form-group">
              <label>Quantité *</label>
              <input
                type="number"
                min="1"
                value={form.quantite}
                onChange={e => setForm({ ...form, quantite: parseInt(e.target.value) })}
                required
              />
            </div>

            <div className="form-group">
              <label>Date de retour prévue *</label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={form.date_retour_prevue}
                onChange={e => setForm({ ...form, date_retour_prevue: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Observations</label>
              <textarea
                value={form.observations}
                onChange={e => setForm({ ...form, observations: e.target.value })}
                placeholder="Motif de l'emprunt, précisions..."
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="btn-secondary"
              >
                Annuler
              </button>
              <button type="submit" className="btn-primary">
                {user?.role === 'admin' ? 'Enregistrer' : 'Envoyer la demande'}
              </button>
            </div>

          </form>
        </Modal>
      )}
    </div>
  );
};

export default Emprunts;