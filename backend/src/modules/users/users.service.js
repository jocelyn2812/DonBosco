const pool = require('../../config/db');
const bcrypt = require('bcryptjs');

const getAll = async () => {
  const result = await pool.query(
    `SELECT u.id, u.nom, u.prenom, u.email, u.role, u.actif,
            d.nom AS domaine, u.created_at
     FROM users u
     LEFT JOIN domaines d ON u.domaine_id = d.id
     ORDER BY u.created_at DESC`
  );
  return result.rows;
};

const getById = async (id) => {
  const result = await pool.query(
    `SELECT u.id, u.nom, u.prenom, u.email, u.role, u.actif,
            d.nom AS domaine, u.created_at
     FROM users u
     LEFT JOIN domaines d ON u.domaine_id = d.id
     WHERE u.id = $1`,
    [id]
  );
  return result.rows[0];
};

const create = async (data) => {
  const { nom, prenom, email, mot_de_passe, role, domaine_id } = data;
  const hash = await bcrypt.hash(mot_de_passe, 10);

  const result = await pool.query(
    `INSERT INTO users (nom, prenom, email, mot_de_passe, role, domaine_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, nom, prenom, email, role, domaine_id`,
    [nom, prenom, email, hash, role, domaine_id || null]
  );
  return result.rows[0];
};

const update = async (id, data) => {
  const { nom, prenom, email, role, domaine_id, actif } = data;

  const result = await pool.query(
    `UPDATE users
     SET nom=$1, prenom=$2, email=$3, role=$4, domaine_id=$5, actif=$6
     WHERE id=$7
     RETURNING id, nom, prenom, email, role, actif`,
    [nom, prenom, email, role, domaine_id || null, actif, id]
  );
  return result.rows[0];
};

const remove = async (id) => {
  await pool.query(`UPDATE users SET actif = false WHERE id = $1`, [id]);
};

const toggleActif = async (id, actif) => {
  const result = await pool.query(
    `UPDATE users SET actif = $1 WHERE id = $2
     RETURNING id, nom, prenom, email, role, actif`,
    [actif, id]
  );
  return result.rows[0];
};

module.exports = { getAll, getById, create, update, remove, toggleActif };