const approvisService = require('./approvisionnements.service');
const logger = require('../../middlewares/logger');

const getAll = async (req, res) => {
  try {
    const data = await approvisService.getAll();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getDetails = async (req, res) => {
  try {
    const data = await approvisService.getDetails(req.params.id);
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const data = await approvisService.create(req.body, req.user.id);
    await logger(req, 'approvisionnements', data.id, data);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateStatut = async (req, res) => {
  try {
    const data = await approvisService.updateStatut(req.params.id, req.body);
    await logger(req, 'approvisionnements', data.id, data);
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getDetails, create, updateStatut };