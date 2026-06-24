const pool = require('../../config/db');

const getAll = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT n.*, u.nom AS from_nom, u.prenom AS from_prenom, u.role AS from_role
       FROM notifications n
       LEFT JOIN users u ON n.from_user_id = u.id
       WHERE n.to_role = 'admin' AND n.lu = false
       ORDER BY n.created_at DESC
       LIMIT 30`
    );
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const marquerLu = async (req, res) => {
  try {
    await pool.query(`UPDATE notifications SET lu = true WHERE id = $1`, [req.params.id]);
    res.status(200).json({ message: 'Notification marquée comme lue' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, marquerLu };