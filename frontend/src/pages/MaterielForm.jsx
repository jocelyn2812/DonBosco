import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

const MaterielForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState({
    nom: '', description: '', categorie_id: '',
    etat: 'neuf', quantite: 1, quantite_min: 1,
    localisation: '', domaine_nom: ''
  });
  const [categories, setCategories] = useState([]);
  const [domaines, setDomaines] = useState([]);

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data));
    api.get('/domaines').then(r => setDomaines(r.data));

    if (isEdit) {
      api.get(`/materiels/${id}`).then(r => {
        const m = r.data;
        setForm({
          nom: m.nom, description: m.description || '',
          categorie_id: m.categorie_id, etat: m.etat,
          quantite: m.quantite, quantite_min: m.quantite_min,
          localisation: m.localisation || '', domaine_nom: m.domaine || ''
        });
      });
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) {
        await api.put(`/materiels/${id}`, form);
        toast.success('Matériel modifié');
      } else {
        await api.post('/materiels', form);
        toast.success('Matériel ajouté');
      }
      navigate('/materiels');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  return (
    <div className="page">
      <h2>{isEdit ? 'Modifier le matériel' : 'Nouveau matériel'}</h2>

      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label>Nom *</label>
          <input value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Domaine *</label>
            <select
              value={form.domaine_nom}
              onChange={e => setForm({ ...form, domaine_nom: e.target.value })}
              required
            >
              <option value="">Sélectionner</option>
              {domaines.map(d => <option key={d.id} value={d.nom}>{d.nom}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Catégorie *</label>
            <select
              value={form.categorie_id}
              onChange={e => setForm({ ...form, categorie_id: e.target.value })}
              required
            >
              <option value="">Sélectionner</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>État *</label>
            <select value={form.etat} onChange={e => setForm({ ...form, etat: e.target.value })}>
              <option value="neuf">Neuf</option>
              <option value="bon_etat">Bon état</option>
              <option value="use">Usé</option>
              <option value="en_panne">En panne</option>
              <option value="hors_service">Hors service</option>
            </select>
          </div>

          <div className="form-group">
            <label>Localisation</label>
            <input value={form.localisation} onChange={e => setForm({ ...form, localisation: e.target.value })} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Quantité *</label>
            <input type="number" min="0" value={form.quantite} onChange={e => setForm({ ...form, quantite: parseInt(e.target.value) })} required />
          </div>

          <div className="form-group">
            <label>Quantité minimum</label>
            <input type="number" min="0" value={form.quantite_min} onChange={e => setForm({ ...form, quantite_min: parseInt(e.target.value) })} />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" onClick={() => navigate('/materiels')} className="btn-secondary">
            Annuler
          </button>
          <button type="submit" className="btn-primary">
            {isEdit ? 'Modifier' : 'Ajouter'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MaterielForm;