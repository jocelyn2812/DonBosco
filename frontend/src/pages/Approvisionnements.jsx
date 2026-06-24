import { useState, useEffect } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';

const Approvisionnements = () => {
  const [appros, setAppros] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [materiels, setMateriels] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [details, setDetails] = useState([{ materiel_id: '', quantite_commandee: 1 }]);
  const [form, setForm] = useState({ fournisseur_id: '', observations: '' });

  const loadAppros = async () => {
    try {
      const res = await api.get('/approvisionnements');
      setAppros(res.data);
    } catch {
      toast.error('Erreur chargement approvisionnements');
    }
  };

  useEffect(() => {
    loadAppros();
    api.get('/fournisseurs').then(r => setFournisseurs(r.data)).catch(() => {});
    api.get('/materiels').then(r => setMateriels(r.data)).catch(() => {});
  }, []);

  const addDetail = () => {
    setDetails([...details, { materiel_id: '', quantite_commandee: 1 }]);
  };

  const removeDetail = (index) => {
    setDetails(details.filter((_, i) => i !== index));
  };

  const updateDetail = (index, field, value) => {
    const updated = [...details];
    updated[index][field] = field === 'quantite_commandee' ? parseInt(value) : value;
    setDetails(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (details.some(d => !d.materiel_id)) {
      toast.error('Sélectionnez un matériel pour chaque ligne');
      return;
    }
    try {
      await api.post('/approvisionnements', { ...form, details });
      toast.success('Approvisionnement créé');
      setShowModal(false);
      setForm({ fournisseur_id: '', observations: '' });
      setDetails([{ materiel_id: '', quantite_commandee: 1 }]);
      loadAppros();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const handleStatut = async (id, statut) => {
    try {
      await api.put(`/approvisionnements/${id}/statut`, { statut });
      toast.success('Statut mis à jour');
      loadAppros();
    } catch {
      toast.error('Erreur mise à jour statut');
    }
  };

  const statutColor = {
    en_attente: 'orange',
    livree: 'green',
    annulee: 'gray'
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Approvisionnements</h2>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Nouvelle commande
        </button>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Fournisseur</th>
            <th>Commandé par</th>
            <th>Date commande</th>
            <th>Date livraison</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {appros.length === 0 ? (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                Aucun approvisionnement
              </td>
            </tr>
          ) : appros.map(a => (
            <tr key={a.id}>
              <td>{a.fournisseur}</td>
              <td>{a.user_prenom} {a.user_nom}</td>
              <td>{new Date(a.date_commande).toLocaleDateString('fr-FR')}</td>
              <td>
                {a.date_livraison
                  ? new Date(a.date_livraison).toLocaleDateString('fr-FR')
                  : '—'}
              </td>
              <td>
                <span className={`badge badge-${statutColor[a.statut]}`}>
                  {a.statut}
                </span>
              </td>
              <td>
                {a.statut === 'en_attente' && (
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      onClick={() => handleStatut(a.id, 'livree')}
                      className="btn-small green"
                    >
                      Livré
                    </button>
                    <button
                      onClick={() => handleStatut(a.id, 'annulee')}
                      className="btn-small"
                      style={{ background: 'var(--danger-bg)', color: 'var(--danger)', borderColor: '#f5c0bc' }}
                    >
                      Annuler
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <Modal title="Nouvelle commande" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label>Fournisseur *</label>
              <select
                value={form.fournisseur_id}
                onChange={e => setForm({ ...form, fournisseur_id: e.target.value })}
                required
              >
                <option value="">Sélectionner</option>
                {fournisseurs.map(f => (
                  <option key={f.id} value={f.id}>{f.nom}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Observations</label>
              <textarea
                value={form.observations}
                onChange={e => setForm({ ...form, observations: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Matériels commandés *</label>
              {details.map((detail, index) => (
                <div
                  key={index}
                  style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}
                >
                  <select
                    value={detail.materiel_id}
                    onChange={e => updateDetail(index, 'materiel_id', e.target.value)}
                    required
                    style={{ flex: 2 }}
                  >
                    <option value="">Matériel</option>
                    {materiels.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.nom} ({m.reference})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={detail.quantite_commandee}
                    onChange={e => updateDetail(index, 'quantite_commandee', e.target.value)}
                    style={{ flex: 1 }}
                    required
                  />
                  {details.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDetail(index)}
                      className="btn-icon delete"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={addDetail} className="btn-secondary" style={{ marginTop: '0.25rem' }}>
                + Ajouter une ligne
              </button>
            </div>

            <div className="form-actions">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                Annuler
              </button>
              <button type="submit" className="btn-primary">
                Enregistrer
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Approvisionnements;