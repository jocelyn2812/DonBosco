const pool = require('../../config/db');

const getAll = async () => {
  const result = await pool.query(
    `SELECT mv.*, m.nom AS materiel, m.reference,
            u.nom AS user_nom, u.prenom AS user_prenom, u.role AS user_role,
            v.nom AS validated_by_nom, v.prenom AS validated_by_prenom
     FROM mouvements mv
     LEFT JOIN materiels m ON mv.materiel_id = m.id
     LEFT JOIN users u ON mv.user_id = u.id
     LEFT JOIN users v ON mv.validated_by = v.id
     ORDER BY mv.date_mouvement DESC`
  );
  return result.rows;
};

const getByMateriel = async (materiel_id) => {
  const result = await pool.query(
    `SELECT mv.*, u.nom AS user_nom, u.prenom AS user_prenom
     FROM mouvements mv
     LEFT JOIN users u ON mv.user_id = u.id
     WHERE mv.materiel_id = $1
     ORDER BY mv.date_mouvement DESC`,
    [materiel_id]
  );
  return result.rows;
};

const create = async (data, userId, app) => {
  const { materiel_id, type, quantite, motif } = data;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userRes = await client.query(
      `SELECT nom, prenom, role FROM users WHERE id = $1`, [userId]
    );
    const user = userRes.rows[0];

    const materielRes = await client.query(
      `SELECT nom, reference, quantite FROM materiels WHERE id = $1`, [materiel_id]
    );
    const materiel = materielRes.rows[0];
    if (!materiel) throw new Error('Matériel introuvable');

    // Consultant → toujours en attente de validation
    const validation_statut = user.role === 'consultant' ? 'en_attente' : 'accepte';

    const result = await client.query(
      `INSERT INTO mouvements (materiel_id, type, quantite, motif, user_id, validation_statut)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [materiel_id, type, quantite, motif, userId, validation_statut]
    );
    const mouvement = result.rows[0];

    // Appliquer immédiatement si accepté (admin / responsable)
    if (validation_statut === 'accepte') {
      if (type === 'entree' || type === 'retour') {
        await client.query(
          `UPDATE materiels SET quantite = quantite + $1, updated_at = NOW() WHERE id = $2`,
          [quantite, materiel_id]
        );
      } else {
        if (materiel.quantite < quantite) throw new Error('Stock insuffisant');
        await client.query(
          `UPDATE materiels SET quantite = quantite - $1, updated_at = NOW() WHERE id = $2`,
          [quantite, materiel_id]
        );
      }
    }

    // Notification admin si action consultant
    if (user.role === 'consultant') {
      const notifResult = await client.query(
        `INSERT INTO notifications (type, message, mouvement_id, from_user_id, to_role)
         VALUES ($1, $2, $3, $4, 'admin') RETURNING *`,
        [
          'mouvement_demande',
          `${user.prenom} ${user.nom} demande un mouvement "${type}" sur "${materiel.nom}" (${materiel.reference}) — Qté : ${quantite}`,
          mouvement.id,
          userId,
        ]
      );

      if (app) {
        const io = app.get('io');
        const connectedUsers = app.get('connectedUsers');
        const admins = await client.query(
          `SELECT id FROM users WHERE role = 'admin' AND actif = true`
        );
        admins.rows.forEach(admin => {
          const socketId = connectedUsers.get(String(admin.id));
          if (socketId) {
            io.to(socketId).emit('nouvelle_notification', {
              id: notifResult.rows[0].id,
              type: 'mouvement',
              message: notifResult.rows[0].message,
              mouvement_id: mouvement.id,
              from: `${user.prenom} ${user.nom}`,
              created_at: new Date(),
            });
          }
        });
      }
    }

    await client.query('COMMIT');
    return mouvement;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const valider = async (id, decision, adminId, app) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const mvRes = await client.query(
      `SELECT mv.*, m.nom AS materiel_nom, m.quantite AS stock_actuel
       FROM mouvements mv
       JOIN materiels m ON mv.materiel_id = m.id
       WHERE mv.id = $1`,
      [id]
    );
    const mouvement = mvRes.rows[0];
    if (!mouvement) throw new Error('Mouvement introuvable');
    if (mouvement.validation_statut !== 'en_attente')
      throw new Error('Ce mouvement a déjà été traité');

    if (decision === 'accepte') {
      if (mouvement.type === 'entree' || mouvement.type === 'retour') {
        await client.query(
          `UPDATE materiels SET quantite = quantite + $1, updated_at = NOW() WHERE id = $2`,
          [mouvement.quantite, mouvement.materiel_id]
        );
      } else {
        if (mouvement.stock_actuel < mouvement.quantite)
          throw new Error('Stock insuffisant pour accepter ce mouvement');
        await client.query(
          `UPDATE materiels SET quantite = quantite - $1, updated_at = NOW() WHERE id = $2`,
          [mouvement.quantite, mouvement.materiel_id]
        );
      }
    }

    await client.query(
      `UPDATE mouvements
       SET validation_statut = $1, validated_by = $2, validated_at = NOW()
       WHERE id = $3`,
      [decision, adminId, id]
    );

    await client.query(
      `UPDATE notifications SET lu = true WHERE mouvement_id = $1`, [id]
    );

    if (app) {
      const io = app.get('io');
      const connectedUsers = app.get('connectedUsers');
      const socketId = connectedUsers.get(String(mouvement.user_id));
      if (socketId) {
        io.to(socketId).emit('mouvement_valide', {
          mouvement_id: id,
          decision,
          materiel: mouvement.materiel_nom,
          message: decision === 'accepte'
            ? `✅ Votre demande de mouvement sur "${mouvement.materiel_nom}" a été acceptée.`
            : `❌ Votre demande de mouvement sur "${mouvement.materiel_nom}" a été refusée.`,
        });
      }
    }

    await client.query('COMMIT');
    return { message: decision === 'accepte' ? 'Mouvement accepté' : 'Mouvement refusé' };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { getAll, getByMateriel, create, valider };