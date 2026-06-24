const pool = require('../../config/db');

const getStats = async () => {
  const [materiels, emprunts, maintenances, alertes] = await Promise.all([
    pool.query(`SELECT COUNT(*) AS total FROM materiels`),
    pool.query(`SELECT COUNT(*) AS total FROM emprunts WHERE statut = 'en_cours'`),
    pool.query(`SELECT COUNT(*) AS total FROM maintenances WHERE statut != 'repare'`),
    pool.query(`SELECT COUNT(*) AS total FROM materiels WHERE quantite <= quantite_min`)
  ]);

  return {
    total_materiels: parseInt(materiels.rows[0].total),
    emprunts_en_cours: parseInt(emprunts.rows[0].total),
    maintenances_actives: parseInt(maintenances.rows[0].total),
    alertes_stock: parseInt(alertes.rows[0].total)
  };
};

const getAlertes = async () => {
  const result = await pool.query(
    `SELECT m.id, m.reference, m.nom, m.quantite, m.quantite_min,
            c.nom AS categorie, d.nom AS domaine
     FROM materiels m
     LEFT JOIN categories c ON m.categorie_id = c.id
     LEFT JOIN domaines d ON c.domaine_id = d.id
     WHERE m.quantite <= m.quantite_min
     ORDER BY m.quantite ASC`
  );
  return result.rows;
};

const getActiviteRecente = async () => {
  const result = await pool.query(
    `SELECT l.*, u.nom, u.prenom
     FROM logs l
     LEFT JOIN users u ON l.user_id = u.id
     ORDER BY l.created_at DESC
     LIMIT 20`
  );
  return result.rows;
};
const getStatsGraphiques = async () => {
  const [stockDomaine, repartitionEtat, mouvements30j] = await Promise.all([

    // Stock total par domaine
    pool.query(`
      SELECT d.nom AS domaine, SUM(m.quantite) AS total
      FROM materiels m
      LEFT JOIN categories c ON m.categorie_id = c.id
      LEFT JOIN domaines d ON c.domaine_id = d.id
      GROUP BY d.nom
      ORDER BY total DESC
    `),

    // Répartition des états
    pool.query(`
      SELECT etat, COUNT(*) AS total
      FROM materiels
      GROUP BY etat
      ORDER BY total DESC
    `),

    // Mouvements des 30 derniers jours
    pool.query(`
      SELECT
        DATE(date_mouvement) AS jour,
        type,
        COUNT(*) AS total
      FROM mouvements
      WHERE date_mouvement >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(date_mouvement), type
      ORDER BY jour ASC
    `),
  ]);

  // Formater mouvements en série chronologique
  const joursMap = {};
  mouvements30j.rows.forEach(row => {
    const jour = row.jour.toISOString().split('T')[0];
    if (!joursMap[jour]) joursMap[jour] = { jour, entree: 0, sortie: 0, emprunt: 0, retour: 0 };
    joursMap[jour][row.type] = parseInt(row.total);
  });

  return {
    stockDomaine: stockDomaine.rows.map(r => ({
      domaine: r.domaine || 'Autres',
      total: parseInt(r.total)
    })),
    repartitionEtat: repartitionEtat.rows.map(r => ({
      etat: r.etat,
      total: parseInt(r.total)
    })),
    mouvements30j: Object.values(joursMap),
  };
};

module.exports = { getStats, getAlertes, getActiviteRecente, getStatsGraphiques };