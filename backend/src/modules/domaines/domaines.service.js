const pool = require('../../config/db');

const getAll = async () => {
  const result = await pool.query(
    `SELECT * FROM domaines ORDER BY created_at DESC`
  );
  return result.rows;
};

const getById = async (id) => {
  const result = await pool.query(
    `SELECT * FROM domaines WHERE id = $1`, [id]
  );
  return result.rows[0];
};

const create = async (data) => {
  const { nom, description } = data;
  const result = await pool.query(
    `INSERT INTO domaines (nom, description)
     VALUES ($1, $2) RETURNING *`,
    [nom, description]
  );
  return result.rows[0];
};

const update = async (id, data) => {
  const { nom, description } = data;
  const result = await pool.query(
    `UPDATE domaines SET nom=$1, description=$2
     WHERE id=$3 RETURNING *`,
    [nom, description, id]
  );
  return result.rows[0];
};

const remove = async (id) => {
  await pool.query(`DELETE FROM domaines WHERE id = $1`, [id]);
};

module.exports = { getAll, getById, create, update, remove };