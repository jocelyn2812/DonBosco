import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';
import { Plus, Pencil, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const Materiels = () => {
  const [materiels, setMateriels] = useState([]);
  const [domaines, setDomaines] = useState([]);
  const [filters, setFilters] = useState({ domaine_id: '', etat: '' });
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchMateriels = async () => {
    try {
      const params = {};
      if (filters.domaine_id) params.domaine_id = filters.domaine_id;
      if (filters.etat) params.etat = filters.etat;
      const res = await api.get('/materiels', { params });
      setMateriels(res.data);
    } catch {
      toast.error('Erreur chargement matériels');
    }
  };

  useEffect(() => {
    fetchMateriels();
    api.get('/domaines').then(r => setDomaines(r.data));
  }, [filters]);

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce matériel ?')) return;
    try {
      await api.delete(`/materiels/${id}`);
      toast.success('Matériel supprimé');
      fetchMateriels();
    } catch {
      toast.error('Erreur suppression');
    }
  };

  const etatLabel = {
    neuf: 'Neuf', bon_etat: 'Bon état',
    use: 'Usé', en_panne: 'En panne', hors_service: 'Hors service'
  };

  const etatColor = {
    neuf: 'green', bon_etat: 'blue', use: 'orange',
    en_panne: 'red', hors_service: 'gray'
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Matériels</h2>
        {['admin', 'responsable'].includes(user?.role) && (
          <button className="btn-primary" onClick={() => navigate('/materiels/nouveau')}>
            <Plus size={16} /> Ajouter
          </button>
        )}
      </div>

      <div className="filters">
        <select value={filters.domaine_id} onChange={e => setFilters({ ...filters, domaine_id: e.target.value })}>
          <option value="">Tous les domaines</option>
          {domaines.map(d => <option key={d.id} value={d.id}>{d.nom}</option>)}
        </select>

        <select value={filters.etat} onChange={e => setFilters({ ...filters, etat: e.target.value })}>
          <option value="">Tous les états</option>
          <option value="neuf">Neuf</option>
          <option value="bon_etat">Bon état</option>
          <option value="use">Usé</option>
          <option value="en_panne">En panne</option>
          <option value="hors_service">Hors service</option>
        </select>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Référence</th>
            <th>Nom</th>
            <th>Catégorie</th>
            <th>Domaine</th>
            <th>État</th>
            <th>Quantité</th>
            <th>Localisation</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {materiels.map(m => (
            <tr key={m.id}>
              <td><code>{m.reference}</code></td>
              <td>{m.nom}</td>
              <td>{m.categorie}</td>
              <td>{m.domaine}</td>
              <td>
                <span className={`badge badge-${etatColor[m.etat]}`}>
                  {etatLabel[m.etat]}
                </span>
              </td>
              <td className={m.quantite <= m.quantite_min ? 'text-danger' : ''}>
                {m.quantite}
              </td>
              <td>{m.localisation}</td>
              <td className="actions">
                {['admin', 'responsable'].includes(user?.role) && (
                  <>
                    <button onClick={() => navigate(`/materiels/${m.id}/modifier`)} className="btn-icon edit">
                      <Pencil size={15} />
                    </button>
                    {user?.role === 'admin' && (
                      <button onClick={() => handleDelete(m.id)} className="btn-icon delete">
                        <Trash2 size={15} />
                      </button>
                    )}
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Materiels;