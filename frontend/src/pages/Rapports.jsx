import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FileText, Download } from 'lucide-react';

const Rapports = () => {
  const [inventaire, setInventaire] = useState([]);
  const [mouvements, setMouvements] = useState([]);
  const [filters, setFilters] = useState({ date_debut: '', date_fin: '' });
  const [activeTab, setActiveTab] = useState('inventaire');
  const [loadingPDF, setLoadingPDF] = useState(false);
  const [loadingExcel, setLoadingExcel] = useState(false);

  const fetchInventaire = async () => {
    try {
      const res = await api.get('/rapports/inventaire');
      setInventaire(res.data);
      toast.success(`${res.data.length} matériels chargés`);
    } catch {
      toast.error('Erreur chargement inventaire');
    }
  };

  const fetchMouvements = async () => {
    try {
      const res = await api.get('/rapports/mouvements', { params: filters });
      setMouvements(res.data);
      toast.success(`${res.data.length} mouvements chargés`);
    } catch {
      toast.error('Erreur chargement mouvements');
    }
  };

  // Export PDF — via Axios avec token, téléchargement blob
  const exportPDF = async () => {
    setLoadingPDF(true);
    try {
      const res = await api.get('/rapports/export/pdf', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'inventaire_donbosco.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('PDF téléchargé');
    } catch {
      toast.error('Erreur export PDF');
    } finally {
      setLoadingPDF(false);
    }
  };

  // Export Excel — même approche blob
  const exportExcel = async () => {
    setLoadingExcel(true);
    try {
      const res = await api.get('/rapports/export/excel', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(
        new Blob([res.data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        })
      );
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'inventaire_donbosco.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Excel téléchargé');
    } catch {
      toast.error('Erreur export Excel');
    } finally {
      setLoadingExcel(false);
    }
  };

  const etatLabel = {
    neuf: 'Neuf', bon_etat: 'Bon état', use: 'Usé',
    en_panne: 'En panne', hors_service: 'Hors service'
  };

  const etatColor = {
    neuf: 'green', bon_etat: 'blue', use: 'orange',
    en_panne: 'red', hors_service: 'gray'
  };

  const typeColor = {
    entree: 'green', sortie: 'red',
    emprunt: 'orange', retour: 'blue'
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Rapports</h2>
        <div className="export-buttons">
          <button
            onClick={exportPDF}
            className="btn-secondary"
            disabled={loadingPDF}
          >
            <Download size={16} />
            {loadingPDF ? 'Génération...' : 'Export PDF'}
          </button>
          <button
            onClick={exportExcel}
            className="btn-secondary"
            disabled={loadingExcel}
          >
            <Download size={16} />
            {loadingExcel ? 'Génération...' : 'Export Excel'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={activeTab === 'inventaire' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('inventaire')}
        >
          Inventaire
        </button>
        <button
          className={activeTab === 'mouvements' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('mouvements')}
        >
          Mouvements
        </button>
      </div>

      {/* Inventaire */}
      {activeTab === 'inventaire' && (
        <div>
          <div style={{ margin: '1rem 0' }}>
            <button onClick={fetchInventaire} className="btn-primary">
              <FileText size={16} /> Générer l'inventaire
            </button>
          </div>

          {inventaire.length > 0 && (
            <table className="table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Nom</th>
                  <th>Catégorie</th>
                  <th>Domaine</th>
                  <th>État</th>
                  <th>Quantité</th>
                  <th>Minimum</th>
                  <th>Localisation</th>
                </tr>
              </thead>
              <tbody>
                {inventaire.map((item, i) => (
                  <tr key={i}>
                    <td><code>{item.reference}</code></td>
                    <td>{item.nom}</td>
                    <td>{item.categorie}</td>
                    <td>{item.domaine}</td>
                    <td>
                      <span className={`badge badge-${etatColor[item.etat]}`}>
                        {etatLabel[item.etat] || item.etat}
                      </span>
                    </td>
                    <td className={item.quantite <= item.quantite_min ? 'text-danger' : ''}>
                      {item.quantite}
                    </td>
                    <td>{item.quantite_min}</td>
                    <td>{item.localisation || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Mouvements */}
      {activeTab === 'mouvements' && (
        <div>
          <div className="filters" style={{ margin: '1rem 0' }}>
            <input
              type="date"
              value={filters.date_debut}
              onChange={e => setFilters({ ...filters, date_debut: e.target.value })}
            />
            <input
              type="date"
              value={filters.date_fin}
              onChange={e => setFilters({ ...filters, date_fin: e.target.value })}
            />
            <button onClick={fetchMouvements} className="btn-primary">
              <FileText size={16} /> Filtrer
            </button>
          </div>

          {mouvements.length > 0 && (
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
                {mouvements.map((m, i) => (
                  <tr key={i}>
                    <td>{m.materiel}</td>
                    <td><code>{m.reference}</code></td>
                    <td>
                      <span className={`badge badge-${typeColor[m.type]}`}>
                        {m.type}
                      </span>
                    </td>
                    <td>{m.quantite}</td>
                    <td>{m.motif || '—'}</td>
                    <td>{m.user_prenom} {m.user_nom}</td>
                    <td>
                      {new Date(m.date_mouvement).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default Rapports;