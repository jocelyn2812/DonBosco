const pool = require('../config/db');

const ACTION_LABELS = {
  POST: 'a ajouté',
  PUT: 'a modifié',
  DELETE: 'a supprimé',
};

const TABLES_AVEC_NOTIF_SPECIFIQUE = ['emprunts', 'mouvements'];

const logger = async (req, table, enregistrementId, details) => {
  try {
    await pool.query(
      `INSERT INTO logs (user_id, action, table_concernee, enregistrement_id, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user?.id || null, req.method, table, enregistrementId, JSON.stringify(details)]
    );

    // Notifier l'admin pour TOUTE action de TOUT utilisateur non-admin
    if (
      req.user &&
      req.user.role !== 'admin' &&
      req.method !== 'GET' &&
      !TABLES_AVEC_NOTIF_SPECIFIQUE.includes(table)
    ) {
      const userRes = await pool.query(
        `SELECT nom, prenom, role FROM users WHERE id = $1`, [req.user.id]
      );
      const user = userRes.rows[0];
      if (!user) return;

      const actionLabel = ACTION_LABELS[req.method] || req.method;
      const message = `${user.prenom} ${user.nom} (${user.role}) ${actionLabel} dans "${table}"`;

      const notifResult = await pool.query(
        `INSERT INTO notifications (type, message, from_user_id, to_role)
         VALUES ($1, $2, $3, 'admin') RETURNING *`,
        ['action_generale', message, req.user.id]
      );

      const app = req.app;
      if (app) {
        const io = app.get('io');
        const connectedUsers = app.get('connectedUsers');
        if (io && connectedUsers) {
          const admins = await pool.query(
            `SELECT id FROM users WHERE role = 'admin' AND actif = true`
          );
          admins.rows.forEach(admin => {
            const socketId = connectedUsers.get(String(admin.id));
            if (socketId) {
              io.to(socketId).emit('nouvelle_notification', {
                id: notifResult.rows[0].id,
                type: 'action_generale',
                message,
                from: `${user.prenom} ${user.nom}`,
                table,
                created_at: new Date(),
              });
            }
          });
        }
      }
    }
  } catch (err) {
    console.error('Erreur logger :', err.message);
  }
};

module.exports = logger;