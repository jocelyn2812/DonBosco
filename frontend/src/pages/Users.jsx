import { useState, useEffect } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus, Pencil, UserX } from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [domaines, setDomaines] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '', mot_de_passe: '',
    role: 'consultant', domaine_id: '', actif: true
  });

  const fetch = async () => {
    const res = await api.get('/users');
    setUsers(res.data);
  };

  useEffect(() => {
    fetch();
    api.get('/domaines').then(r => setDomaines(r.data));
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ nom: '', prenom: '', email: '', mot_de_passe: '', role: 'consultant', domaine_id: '', actif: true });
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditing(u);
    setForm({ nom: u.nom, prenom: u.prenom, email: u.email, mot_de_passe: '', role: u.role, domaine_id: u.domaine_id || '', actif: u.actif });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/users/${editing.id}`, form);
        toast.success('Utilisateur modifié');
      } else {
        await api.post('/users', form);
        toast.success('Utilisateur créé');
      }
      setShowModal(false);
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const handleDesactiver = async (id) => {
    if (!confirm('Désactiver cet utilisateur ?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('Utilisateur désactivé');
      fetch();
    } catch { toast.error('Erreur'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Utilisateurs</h2>
        <button className="btn-primary" onClick={openNew}><Plus size={16} /> Ajouter</button>
      </div>

      <table className="table">
        <thead>
          <tr><th>Nom</th><th>Prénom</th><th>Email</th><th>Rôle</th><th>Domaine</th><th>Statut</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td>{u.nom}</td><td>{u.prenom}</td><td>{u.email}</td>
              <td><span className="badge badge-blue">{u.role}</span></td>
              <td>{u.domaine || '—'}</td>
              <td><span className={`badge badge-${u.actif ? 'green' : 'gray'}`}>{u.actif ? 'Actif' : 'Inactif'}</span></td>
              <td className="actions">
                  <button
  onClick={async () => {
    try {
      await api.put(`/users/${u.id}/toggle-actif`, { actif: !u.actif });
      toast.success(u.actif ? 'Utilisateur suspendu' : 'Utilisateur activé');
      fetch();
    } catch {
      toast.error('Erreur');
    }
  }}
  className="btn-small"
  style={{
    background: u.actif ? 'var(--danger-bg)' : 'var(--success-bg)',
    color: u.actif ? 'var(--danger)' : 'var(--success)',
    border: `1px solid ${u.actif ? '#f5c0bc' : '#b7dfc9'}`,
  }}
>
  {u.actif ? 'Suspendre' : 'Activer'}
</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <Modal title={editing ? 'Modifier utilisateur' : 'Nouvel utilisateur'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-row">
              <div className="form-group">
                <label>Nom *</label>
                <input value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Prénom *</label>
                <input value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            {!editing && (
              <div className="form-group">
                <label>Mot de passe *</label>
                <input type="password" value={form.mot_de_passe} onChange={e => setForm({ ...form, mot_de_passe: e.target.value })} required />
              </div>
            )}
            <div className="form-row">
              <div className="form-group">
                <label>Rôle *</label>
                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="admin">Admin</option>
                  <option value="responsable">Responsable</option>
                  <option value="consultant">Consultant</option>
                </select>
              </div>
              <div className="form-group">
                <label>Domaine</label>
                <select value={form.domaine_id} onChange={e => setForm({ ...form, domaine_id: e.target.value })}>
                  <option value="">Aucun</option>
                  {domaines.map(d => <option key={d.id} value={d.id}>{d.nom}</option>)}
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
              <button type="submit" className="btn-primary">{editing ? 'Modifier' : 'Créer'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Users;