const mouvementsService = require('./mouvements.service');
const logger = require('../../middlewares/logger');

const getAll = async (req, res) => {
  try {
    const data = await mouvementsService.getAll();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getByMateriel = async (req, res) => {
  try {
    const data = await mouvementsService.getByMateriel(req.params.id);
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const data = await mouvementsService.create(req.body, req.user.id, req.app);
    await logger(req, 'mouvements', data.id, data);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const valider = async (req, res) => {
  try {
    const { decision } = req.body;
    if (!['accepte', 'annule'].includes(decision))
      return res.status(400).json({ message: 'Décision invalide' });

    const data = await mouvementsService.valider(req.params.id, decision, req.user.id, req.app);
    await logger(req, 'mouvements', req.params.id, { action: `validation_${decision}` });
    res.status(200).json(data);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = { getAll, getByMateriel, create, valider };