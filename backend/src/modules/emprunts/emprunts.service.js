const pool = require('../../config/db');

const getAll = async () => {
  const result = await pool.query(
    `SELECT e.*, m.nom AS materiel, m.reference,
            u.nom AS user_nom, u.prenom AS user_prenom,
            v.nom AS validated_by_nom, v.prenom AS validated_by_prenom
     FROM emprunts e
     LEFT JOIN materiels m ON e.materiel_id = m.id
     LEFT JOIN users u ON e.user_id = u.id
     LEFT JOIN users v ON e.validated_by = v.id
     ORDER BY e.date_emprunt DESC`
  );
  return result.rows;
};

const getEnRetard = async () => {
  const result = await pool.query(
    `SELECT e.*, m.nom AS materiel, m.reference,
            u.nom AS user_nom, u.prenom AS user_prenom
     FROM emprunts e
     LEFT JOIN materiels m ON e.materiel_id = m.id
     LEFT JOIN users u ON e.user_id = u.id
     WHERE e.statut = 'en_cours'
       AND e.validation_statut = 'accepte'
       AND e.date_retour_prevue < NOW()
     ORDER BY e.date_retour_prevue ASC`
  );
  return result.rows;
};

const create = async (data, user_id, app) => {
  const { materiel_id, quantite, date_retour_prevue, observations } = data;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Récupérer info user
    const userRes = await client.query(
      `SELECT nom, prenom, role FROM users WHERE id = $1`, [user_id]
    );
    const user = userRes.rows[0];

    // Récupérer info matériel
    const materielRes = await client.query(
      `SELECT nom, reference, quantite FROM materiels WHERE id = $1`, [materiel_id]
    );
    const materiel = materielRes.rows[0];

    if (!materiel) throw new Error('Matériel introuvable');
    if (materiel.quantite < quantite) throw new Error('Stock insuffisant');

    // Déterminer validation_statut selon le rôle
    // Admin → accepté directement
    // Responsable/Consultant → en attente de validation
    const validation_statut = user.role === 'admin' ? 'accepte' : 'en_attente';

    const result = await client.query(
      `INSERT INTO emprunts
        (materiel_id, user_id, quantite, date_retour_prevue, observations, validation_statut)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [materiel_id, user_id, quantite, date_retour_prevue, observations, validation_statut]
    );

    const emprunt = result.rows[0];

    // Si admin → déduire le stock directement
    if (user.role === 'admin') {
      await client.query(
        `UPDATE materiels SET quantite = quantite - $1, updated_at = NOW()
         WHERE id = $2`,
        [quantite, materiel_id]
      );
    }

    // Créer notification pour admin
    if (user.role !== 'admin') {
      const notifResult = await client.query(
        `INSERT INTO notifications
          (type, message, emprunt_id, from_user_id, to_role)
         VALUES ($1, $2, $3, $4, 'admin') RETURNING *`,
        [
          'emprunt_demande',
          `${user.prenom} ${user.nom} demande l'emprunt de "${materiel.nom}" (${materiel.reference}) — Qté : ${quantite}`,
          emprunt.id,
          user_id,
        ]
      );

      // Émettre Socket.io vers tous les admins connectés
      if (app) {
        const io = app.get('io');
        const connectedUsers = app.get('connectedUsers');

        // Trouver tous les admins en base
        const admins = await client.query(
          `SELECT id FROM users WHERE role = 'admin' AND actif = true`
        );

        admins.rows.forEach(admin => {
          const socketId = connectedUsers.get(String(admin.id));
          if (socketId) {
            io.to(socketId).emit('nouvelle_notification', {
              id: notifResult.rows[0].id,
              message: notifResult.rows[0].message,
              emprunt_id: emprunt.id,
              from: `${user.prenom} ${user.nom}`,
              created_at: new Date(),
            });
          }
        });
      }
    }

    await client.query('COMMIT');
    return emprunt;

  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const retour = async (id, observations) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const emprunt = await client.query(
      `SELECT * FROM emprunts WHERE id = $1`, [id]
    );
    if (!emprunt.rows[0]) throw new Error('Emprunt introuvable');

    const { materiel_id, quantite, validation_statut } = emprunt.rows[0];

    await client.query(
      `UPDATE emprunts
       SET statut='retourne', date_retour_effective=NOW(), observations=$1
       WHERE id=$2`,
      [observations, id]
    );

    // Restituer stock seulement si l'emprunt avait été accepté
    if (validation_statut === 'accepte') {
      await client.query(
        `UPDATE materiels SET quantite = quantite + $1, updated_at = NOW()
         WHERE id = $2`,
        [quantite, materiel_id]
      );
    }

    await client.query('COMMIT');
    return { message: 'Retour enregistré' };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const valider = async (id, decision, admin_id, app) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const empruntRes = await client.query(
      `SELECT e.*, m.nom AS materiel_nom
       FROM emprunts e
       JOIN materiels m ON e.materiel_id = m.id
       WHERE e.id = $1`,
      [id]
    );

    const emprunt = empruntRes.rows[0];
    if (!emprunt) throw new Error('Emprunt introuvable');
    if (emprunt.validation_statut !== 'en_attente')
      throw new Error('Cet emprunt a déjà été traité');

    if (decision === 'accepte') {
      // Déduire le stock
      await client.query(
        `UPDATE materiels SET quantite = quantite - $1, updated_at = NOW()
         WHERE id = $2`,
        [emprunt.quantite, emprunt.materiel_id]
      );

      await client.query(
        `UPDATE emprunts
         SET validation_statut = 'accepte',
             statut = 'en_cours',
             validated_by = $1,
             validated_at = NOW()
         WHERE id = $2`,
        [admin_id, id]
      );

    } else {
      // Refuser — annuler l'emprunt
      await client.query(
        `UPDATE emprunts
         SET validation_statut = 'annule',
             statut = 'retourne',
             validated_by = $1,
             validated_at = NOW()
         WHERE id = $2`,
        [admin_id, id]
      );
    }

    // Marquer la notification comme lue
    await client.query(
      `UPDATE notifications SET lu = true WHERE emprunt_id = $1`, [id]
    );

    // Notifier l'emprunteur de la décision
    if (app) {
      const io = app.get('io');
      const connectedUsers = app.get('connectedUsers');
      const socketId = connectedUsers.get(String(emprunt.user_id));

      if (socketId) {
        io.to(socketId).emit('emprunt_valide', {
          emprunt_id: id,
          decision,
          materiel: emprunt.materiel_nom,
          message: decision === 'accepte'
            ? `✅ Votre demande d'emprunt pour "${emprunt.materiel_nom}" a été acceptée.`
            : `❌ Votre demande d'emprunt pour "${emprunt.materiel_nom}" a été refusée.`,
        });
      }
    }

    await client.query('COMMIT');
    return { message: decision === 'accepte' ? 'Emprunt accepté' : 'Emprunt refusé' };

  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { getAll, getEnRetard, create, retour, valider };