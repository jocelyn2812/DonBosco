const pool = require('../../config/db');

const searchGlobal = async (query) => {
  const q = `%${query}%`;

  const [materiels, emprunts, maintenances, fournisseurs] = await Promise.all([

    pool.query(`
      SELECT
        m.id, m.reference, m.nom, m.etat, m.quantite,
        c.nom AS categorie, d.nom AS domaine,
        'materiel' AS type
      FROM materiels m
      LEFT JOIN categories c ON m.categorie_id = c.id
      LEFT JOIN domaines d ON c.domaine_id = d.id
      WHERE m.nom ILIKE $1
         OR m.reference ILIKE $1
         OR c.nom ILIKE $1
         OR d.nom ILIKE $1
         OR m.localisation ILIKE $1
      LIMIT 8
    `, [q]),

    pool.query(`
      SELECT
        e.id, m.nom, m.reference,
        u.prenom || ' ' || u.nom AS emprunteur,
        e.statut, e.date_retour_prevue,
        'emprunt' AS type
      FROM emprunts e
      LEFT JOIN materiels m ON e.materiel_id = m.id
      LEFT JOIN users u ON e.user_id = u.id
      WHERE m.nom ILIKE $1
         OR m.reference ILIKE $1
         OR u.nom ILIKE $1
         OR u.prenom ILIKE $1
      LIMIT 5
    `, [q]),

    pool.query(`
      SELECT
        mn.id, m.nom, m.reference,
        mn.description, mn.statut,
        'maintenance' AS type
      FROM maintenances mn
      LEFT JOIN materiels m ON mn.materiel_id = m.id
      WHERE m.nom ILIKE $1
         OR m.reference ILIKE $1
         OR mn.description ILIKE $1
      LIMIT 5
    `, [q]),

    pool.query(`
      SELECT
        f.id, f.nom, f.contact, f.telephone,
        'fournisseur' AS type
      FROM fournisseurs f
      WHERE f.nom ILIKE $1
         OR f.contact ILIKE $1
         OR f.email ILIKE $1
      LIMIT 4
    `, [q]),

  ]);

  return {
    materiels: materiels.rows,
    emprunts: emprunts.rows,
    maintenances: maintenances.rows,
    fournisseurs: fournisseurs.rows,
    total: materiels.rows.length + emprunts.rows.length +
           maintenances.rows.length + fournisseurs.rows.length,
  };
};

module.exports = { searchGlobal };