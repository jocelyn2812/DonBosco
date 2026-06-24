const pool = require('../../config/db');

const getAll = async () => {
  const result = await pool.query(
    `SELECT * FROM fournisseurs ORDER BY created_at DESC`
  );
  return result.rows;
};

const getById = async (id) => {
  const result = await pool.query(
    `SELECT * FROM fournisseurs WHERE id = $1`, [id]
  );
  return result.rows[0];
};

const create = async (data) => {
  const { nom, contact, telephone, email, adresse } = data;
  const result = await pool.query(
    `INSERT INTO fournisseurs (nom, contact, telephone, email, adresse)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [nom, contact, telephone, email, adresse]
  );
  return result.rows[0];
};

const update = async (id, data) => {
  const { nom, contact, telephone, email, adresse } = data;
  const result = await pool.query(
    `UPDATE fournisseurs
     SET nom=$1, contact=$2, telephone=$3, email=$4, adresse=$5
     WHERE id=$6 RETURNING *`,
    [nom, contact, telephone, email, adresse, id]
  );
  return result.rows[0];
};

const remove = async (id) => {
  await pool.query(`DELETE FROM fournisseurs WHERE id = $1`, [id]);
};

module.exports = { getAll, getById, create, update, remove };