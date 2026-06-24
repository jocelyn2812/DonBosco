const pool = require('../../config/db');

const getAll = async () => {
  const result = await pool.query(
    `SELECT c.*, d.nom AS domaine
     FROM categories c
     LEFT JOIN domaines d ON c.domaine_id = d.id
     ORDER BY c.created_at DESC`
  );
  return result.rows;
};

const getById = async (id) => {
  const result = await pool.query(
    `SELECT c.*, d.nom AS domaine
     FROM categories c
     LEFT JOIN domaines d ON c.domaine_id = d.id
     WHERE c.id = $1`,
    [id]
  );
  return result.rows[0];
};

const create = async (data) => {
  const { nom, domaine_id } = data;
  const result = await pool.query(
    `INSERT INTO categories (nom, domaine_id)
     VALUES ($1, $2) RETURNING *`,
    [nom, domaine_id]
  );
  return result.rows[0];
};

const update = async (id, data) => {
  const { nom, domaine_id } = data;
  const result = await pool.query(
    `UPDATE categories SET nom=$1, domaine_id=$2
     WHERE id=$3 RETURNING *`,
    [nom, domaine_id, id]
  );
  return result.rows[0];
};

const remove = async (id) => {
  await pool.query(`DELETE FROM categories WHERE id = $1`, [id]);
};

module.exports = { getAll, getById, create, update, remove };