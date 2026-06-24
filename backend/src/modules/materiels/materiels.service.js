const pool = require('../../config/db');

const generateReference = async (domaine_nom) => {
  const prefix = domaine_nom.substring(0, 4).toUpperCase();
  const result = await pool.query(
    `SELECT COUNT(*) FROM materiels m
     JOIN categories c ON m.categorie_id = c.id
     JOIN domaines d ON c.domaine_id = d.id
     WHERE d.nom = $1`,
    [domaine_nom]
  );
  const count = parseInt(result.rows[0].count) + 1;
  return `${prefix}-${String(count).padStart(3, '0')}`;
};

const getAll = async (filters = {}) => {
  let query = `
    SELECT m.*, c.nom AS categorie, d.nom AS domaine
    FROM materiels m
    LEFT JOIN categories c ON m.categorie_id = c.id
    LEFT JOIN domaines d ON c.domaine_id = d.id
    WHERE 1=1
  `;
  const params = [];
  let i = 1;

  if (filters.categorie_id) {
    query += ` AND m.categorie_id = $${i++}`;
    params.push(filters.categorie_id);
  }
  if (filters.etat) {
    query += ` AND m.etat = $${i++}`;
    params.push(filters.etat);
  }
  if (filters.domaine_id) {
    query += ` AND d.id = $${i++}`;
    params.push(filters.domaine_id);
  }

  query += ` ORDER BY m.created_at DESC`;

  const result = await pool.query(query, params);
  return result.rows;
};

const getById = async (id) => {
  const result = await pool.query(
    `SELECT m.*, c.nom AS categorie, d.nom AS domaine
     FROM materiels m
     LEFT JOIN categories c ON m.categorie_id = c.id
     LEFT JOIN domaines d ON c.domaine_id = d.id
     WHERE m.id = $1`,
    [id]
  );
  return result.rows[0];
};

const create = async (data) => {
  const { nom, description, categorie_id, etat, quantite, quantite_min, localisation, domaine_nom } = data;
  const reference = await generateReference(domaine_nom || 'GEN');

  const result = await pool.query(
    `INSERT INTO materiels (reference, nom, description, categorie_id, etat, quantite, quantite_min, localisation)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [reference, nom, description, categorie_id, etat, quantite, quantite_min, localisation]
  );
  return result.rows[0];
};

const update = async (id, data) => {
  const { nom, description, categorie_id, etat, quantite, quantite_min, localisation } = data;
  const result = await pool.query(
    `UPDATE materiels
     SET nom=$1, description=$2, categorie_id=$3, etat=$4,
         quantite=$5, quantite_min=$6, localisation=$7, updated_at=NOW()
     WHERE id=$8 RETURNING *`,
    [nom, description, categorie_id, etat, quantite, quantite_min, localisation, id]
  );
  return result.rows[0];
};

const remove = async (id) => {
  await pool.query(`DELETE FROM materiels WHERE id = $1`, [id]);
};

module.exports = { getAll, getById, create, update, remove };