const maintenancesService = require('./maintenances.service');
const logger = require('../../middlewares/logger');

const getAll = async (req, res) => {
  try {
    const data = await maintenancesService.getAll();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const data = await maintenancesService.create(req.body, req.user.id);
    await logger(req, 'maintenances', data.id, data);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateStatut = async (req, res) => {
  try {
    const data = await maintenancesService.updateStatut(req.params.id, req.body);
    await logger(req, 'maintenances', data.id, data);
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, create, updateStatut };