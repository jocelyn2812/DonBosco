// Fournisseurs.jsx
import { useState, useEffect } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const Fournisseurs = () => {
  const [fournisseurs, setFournisseurs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nom: '', contact: '', telephone: '', email: '', adresse: '' });

  const fetch = async () => {
    const res = await api.get('/fournisseurs');
    setFournisseurs(res.data);
  };

  useEffect(() => { fetch(); }, []);

  const openNew = () => { setEditing(null); setForm({ nom: '', contact: '', telephone: '', email: '', adresse: '' }); setShowModal(true); };
  const openEdit = (f) => { setEditing(f); setForm({ nom: f.nom, contact: f.contact || '', telephone: f.telephone || '', email: f.email || '', adresse: f.adresse || '' }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      editing ? await api.put(`/fournisseurs/${editing.id}`, form) : await api.post('/fournisseurs', form);
      toast.success(editing ? 'Modifié' : 'Ajouté');
      setShowModal(false);
      fetch();
    } catch { toast.error('Erreur'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ?')) return;
    try { await api.delete(`/fournisseurs/${id}`); toast.success('Supprimé'); fetch(); }
    catch { toast.error('Erreur'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Fournisseurs</h2>
        <button className="btn-primary" onClick={openNew}><Plus size={16} /> Ajouter</button>
      </div>
      <table className="table">
        <thead><tr><th>Nom</th><th>Contact</th><th>Téléphone</th><th>Email</th><th>Actions</th></tr></thead>
        <tbody>
          {fournisseurs.map(f => (
            <tr key={f.id}>
              <td>{f.nom}</td><td>{f.contact}</td><td>{f.telephone}</td><td>{f.email}</td>
              <td className="actions">
                <button onClick={() => openEdit(f)} className="btn-icon edit"><Pencil size={15} /></button>
                <button onClick={() => handleDelete(f.id)} className="btn-icon delete"><Trash2 size={15} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {showModal && (
        <Modal title={editing ? 'Modifier' : 'Nouveau fournisseur'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="form">
            {['nom', 'contact', 'telephone', 'email', 'adresse'].map(field => (
              <div className="form-group" key={field}>
                <label>{field.charAt(0).toUpperCase() + field.slice(1)}{field === 'nom' ? ' *' : ''}</label>
                <input value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} required={field === 'nom'} />
              </div>
            ))}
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

export default Fournisseurs;