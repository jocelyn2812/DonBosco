import { useState, useEffect } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import useAuth from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';

const Maintenances = () => {
  const [maintenances, setMaintenances] = useState([]);
  const [materiels, setMateriels] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ materiel_id: '', description: '' });
  const { user } = useAuth();

  const fetchMaintenances = async () => {
    const res = await api.get('/maintenances');
    setMaintenances(res.data);
  };

  useEffect(() => {
    fetchMaintenances();
    api.get('/materiels').then(r => setMateriels(r.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/maintenances', form);
      toast.success('Panne signalée');
      setShowModal(false);
      fetchMaintenances();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const handleStatut = async (id, statut) => {
    try {
      await api.put(`/maintenances/${id}/statut`, { statut });
      toast.success('Statut mis à jour');
      fetchMaintenances();
    } catch {
      toast.error('Erreur mise à jour');
    }
  };

  const statutColor = { en_attente: 'orange', en_cours: 'blue', repare: 'green' };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Maintenances</h2>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Signaler une panne
        </button>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Matériel</th>
            <th>Description</th>
            <th>Signalé par</th>
            <th>Date</th>
            <th>Statut</th>
            {['admin', 'responsable'].includes(user?.role) && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {maintenances.map(m => (
            <tr key={m.id}>
              <td>{m.materiel}</td>
              <td>{m.description}</td>
              <td>{m.user_prenom} {m.user_nom}</td>
              <td>{new Date(m.date_signalement).toLocaleDateString('fr-FR')}</td>
              <td>
                <span className={`badge badge-${statutColor[m.statut]}`}>{m.statut}</span>
              </td>
              {['admin', 'responsable'].includes(user?.role) && (
                <td>
                  {m.statut === 'en_attente' && (
                    <button onClick={() => handleStatut(m.id, 'en_cours')} className="btn-small">
                      Prendre en charge
                    </button>
                  )}
                  {m.statut === 'en_cours' && (
                    <button onClick={() => handleStatut(m.id, 'repare')} className="btn-small green">
                      Marquer réparé
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <Modal title="Signaler une panne" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label>Matériel *</label>
              <select value={form.materiel_id} onChange={e => setForm({ ...form, materiel_id: e.target.value })} required>
                <option value="">Sélectionner</option>
                {materiels.map(m => <option key={m.id} value={m.id}>{m.nom} ({m.reference})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Description *</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
            </div>
            <div className="form-actions">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
              <button type="submit" className="btn-primary">Signaler</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Maintenances;