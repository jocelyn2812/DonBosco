// Domaines.jsx
import { useState, useEffect } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const Domaines = () => {
  const [domaines, setDomaines] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nom: '', description: '' });

  const fetch = async () => {
    const res = await api.get('/domaines');
    setDomaines(res.data);
  };

  useEffect(() => { fetch(); }, []);

  const openEdit = (d) => {
    setEditing(d);
    setForm({ nom: d.nom, description: d.description || '' });
    setShowModal(true);
  };

  const openNew = () => {
    setEditing(null);
    setForm({ nom: '', description: '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/domaines/${editing.id}`, form);
        toast.success('Domaine modifié');
      } else {
        await api.post('/domaines', form);
        toast.success('Domaine ajouté');
      }
      setShowModal(false);
      fetch();
    } catch { toast.error('Erreur'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ?')) return;
    try {
      await api.delete(`/domaines/${id}`);
      toast.success('Supprimé');
      fetch();
    } catch { toast.error('Erreur'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Domaines</h2>
        <button className="btn-primary" onClick={openNew}><Plus size={16} /> Ajouter</button>
      </div>

      <table className="table">
        <thead><tr><th>Nom</th><th>Description</th><th>Actions</th></tr></thead>
        <tbody>
          {domaines.map(d => (
            <tr key={d.id}>
              <td>{d.nom}</td>
              <td>{d.description}</td>
              <td className="actions">
                <button onClick={() => openEdit(d)} className="btn-icon edit"><Pencil size={15} /></button>
                <button onClick={() => handleDelete(d.id)} className="btn-icon delete"><Trash2 size={15} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <Modal title={editing ? 'Modifier domaine' : 'Nouveau domaine'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label>Nom *</label>
              <input value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="form-actions">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
              <button type="submit" className="btn-primary">{editing ? 'Modifier' : 'Ajouter'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Domaines;