import { useState, useEffect } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';

const Mouvements = () => {
  const [mouvements, setMouvements] = useState([]);
  const [materiels, setMateriels] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ materiel_id: '', type: 'entree', quantite: 1, motif: '' });

  const fetchMouvements = async () => {
    const res = await api.get('/mouvements');
    setMouvements(res.data);
  };

  useEffect(() => {
    fetchMouvements();
    api.get('/materiels').then(r => setMateriels(r.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/mouvements', form);
      toast.success('Mouvement enregistré');
      setShowModal(false);
      fetchMouvements();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const typeColor = { entree: 'green', sortie: 'red', emprunt: 'orange', retour: 'blue' };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Mouvements de stock</h2>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Nouveau mouvement
        </button>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Matériel</th>
            <th>Référence</th>
            <th>Type</th>
            <th>Quantité</th>
            <th>Motif</th>
            <th>Par</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {mouvements.map(m => (
            <tr key={m.id}>
              <td>{m.materiel}</td>
              <td><code>{m.reference}</code></td>
              <td><span className={`badge badge-${typeColor[m.type]}`}>{m.type}</span></td>
              <td>{m.quantite}</td>
              <td>{m.motif}</td>
              <td>{m.user_prenom} {m.user_nom}</td>
              <td>{new Date(m.date_mouvement).toLocaleDateString('fr-FR')}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <Modal title="Nouveau mouvement" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label>Matériel *</label>
              <select value={form.materiel_id} onChange={e => setForm({ ...form, materiel_id: e.target.value })} required>
                <option value="">Sélectionner</option>
                {materiels.map(m => <option key={m.id} value={m.id}>{m.nom} ({m.reference})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Type *</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="entree">Entrée</option>
                <option value="sortie">Sortie</option>
              </select>
            </div>
            <div className="form-group">
              <label>Quantité *</label>
              <input type="number" min="1" value={form.quantite} onChange={e => setForm({ ...form, quantite: parseInt(e.target.value) })} required />
            </div>
            <div className="form-group">
              <label>Motif</label>
              <textarea value={form.motif} onChange={e => setForm({ ...form, motif: e.target.value })} />
            </div>
            <div className="form-actions">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
              <button type="submit" className="btn-primary">Enregistrer</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Mouvements;