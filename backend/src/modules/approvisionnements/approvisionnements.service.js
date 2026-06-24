const pool = require('../../config/db');

const getAll = async () => {
  const result = await pool.query(
    `SELECT a.*, f.nom AS fournisseur,
            u.nom AS user_nom, u.prenom AS user_prenom
     FROM approvisionnements a
     LEFT JOIN fournisseurs f ON a.fournisseur_id = f.id
     LEFT JOIN users u ON a.user_id = u.id
     ORDER BY a.date_commande DESC`
  );
  return result.rows;
};

const getDetails = async (id) => {
  const result = await pool.query(
    `SELECT ad.*, m.nom AS materiel, m.reference
     FROM appro_details ad
     LEFT JOIN materiels m ON ad.materiel_id = m.id
     WHERE ad.approvisionnement_id = $1`,
    [id]
  );
  return result.rows;
};

const create = async (data, user_id) => {
  const { fournisseur_id, observations, details } = data;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO approvisionnements (fournisseur_id, user_id, observations)
       VALUES ($1, $2, $3) RETURNING *`,
      [fournisseur_id, user_id, observations]
    );

    const appro_id = result.rows[0].id;

    for (const detail of details) {
      await client.query(
        `INSERT INTO appro_details (approvisionnement_id, materiel_id, quantite_commandee)
         VALUES ($1, $2, $3)`,
        [appro_id, detail.materiel_id, detail.quantite_commandee]
      );
    }

    await client.query('COMMIT');
    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const updateStatut = async (id, data) => {
  const { statut, details } = data;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const date_livraison = statut === 'livree' ? new Date() : null;

    const result = await client.query(
      `UPDATE approvisionnements
       SET statut=$1, date_livraison=$2
       WHERE id=$3 RETURNING *`,
      [statut, date_livraison, id]
    );

    if (statut === 'livree' && details) {
      for (const detail of details) {
        await client.query(
          `UPDATE appro_details
           SET quantite_recue=$1
           WHERE approvisionnement_id=$2 AND materiel_id=$3`,
          [detail.quantite_recue, id, detail.materiel_id]
        );

        await client.query(
          `UPDATE materiels SET quantite = quantite + $1, updated_at = NOW()
           WHERE id = $2`,
          [detail.quantite_recue, detail.materiel_id]
        );
      }
    }

    await client.query('COMMIT');
    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { getAll, getDetails, create, updateStatut };