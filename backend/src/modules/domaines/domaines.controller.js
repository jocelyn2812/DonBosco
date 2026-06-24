const domainesService = require('./domaines.service');
const logger = require('../../middlewares/logger');

const getAll = async (req, res) => {
  try {
    const data = await domainesService.getAll();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const data = await domainesService.getById(req.params.id);
    if (!data) return res.status(404).json({ message: 'Domaine introuvable' });
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const data = await domainesService.create(req.body);
    await logger(req, 'domaines', data.id, data);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const data = await domainesService.update(req.params.id, req.body);
    await logger(req, 'domaines', data.id, data);
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await domainesService.remove(req.params.id);
    await logger(req, 'domaines', req.params.id, { action: 'suppression' });
    res.status(200).json({ message: 'Domaine supprimé' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getById, create, update, remove };