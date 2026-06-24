const empruntsService = require('./emprunts.service');
const logger = require('../../middlewares/logger');

const getAll = async (req, res) => {
  try {
    const data = await empruntsService.getAll();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getEnRetard = async (req, res) => {
  try {
    const data = await empruntsService.getEnRetard();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const app = req.app;
    const data = await empruntsService.create(req.body, req.user.id, app);
    await logger(req, 'emprunts', data.id, data);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const retour = async (req, res) => {
  try {
    const data = await empruntsService.retour(req.params.id, req.body.observations);
    await logger(req, 'emprunts', req.params.id, { action: 'retour' });
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const valider = async (req, res) => {
  try {
    const { decision } = req.body;
    if (!['accepte', 'annule'].includes(decision))
      return res.status(400).json({ message: 'Décision invalide' });

    const app = req.app;
    const data = await empruntsService.valider(
      req.params.id, decision, req.user.id, app
    );
    await logger(req, 'emprunts', req.params.id, { action: `validation_${decision}` });
    res.status(200).json(data);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getNotifications = async (req, res) => {
  try {
    const pool = require('../../config/db');
    const result = await pool.query(
      `SELECT n.*, u.nom AS from_nom, u.prenom AS from_prenom, u.role AS from_role
       FROM notifications n
       LEFT JOIN users u ON n.from_user_id = u.id
       WHERE n.to_role = 'admin' AND n.lu = false
       ORDER BY n.created_at DESC
       LIMIT 20`
    );
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const marquerLu = async (req, res) => {
  try {
    const pool = require('../../config/db');
    await pool.query(
      `UPDATE notifications SET lu = true WHERE id = $1`, [req.params.id]
    );
    res.status(200).json({ message: 'Notification marquée comme lue' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getEnRetard, create, retour, valider, getNotifications, marquerLu };