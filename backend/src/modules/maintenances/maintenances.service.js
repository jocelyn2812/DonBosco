const pool = require('../../config/db');

const getAll = async () => {
  const result = await pool.query(
    `SELECT mn.*, m.nom AS materiel, m.reference,
            u.nom AS user_nom, u.prenom AS user_prenom
     FROM maintenances mn
     LEFT JOIN materiels m ON mn.materiel_id = m.id
     LEFT JOIN users u ON mn.signale_par = u.id
     ORDER BY mn.date_signalement DESC`
  );
  return result.rows;
};

const create = async (data, user_id) => {
  const { materiel_id, description } = data;

  const result = await pool.query(
    `INSERT INTO maintenances (materiel_id, signale_par, description)
     VALUES ($1, $2, $3) RETURNING *`,
    [materiel_id, user_id, description]
  );

  await pool.query(
    `UPDATE materiels SET etat = 'en_panne', updated_at = NOW()
     WHERE id = $1`,
    [materiel_id]
  );

  return result.rows[0];
};

const updateStatut = async (id, data) => {
  const { statut, observations } = data;
  const date_resolution = statut === 'repare' ? new Date() : null;

  const result = await pool.query(
    `UPDATE maintenances
     SET statut=$1, observations=$2, date_resolution=$3
     WHERE id=$4 RETURNING *`,
    [statut, observations, date_resolution, id]
  );

  if (statut === 'repare') {
    const maintenance = result.rows[0];
    await pool.query(
      `UPDATE materiels SET etat = 'bon_etat', updated_at = NOW()
       WHERE id = $1`,
      [maintenance.materiel_id]
    );
  }

  return result.rows[0];
};

module.exports = { getAll, create, updateStatut };