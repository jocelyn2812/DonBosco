const categoriesService = require('./categories.service');
const logger = require('../../middlewares/logger');

const getAll = async (req, res) => {
  try {
    const data = await categoriesService.getAll();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const data = await categoriesService.getById(req.params.id);
    if (!data) return res.status(404).json({ message: 'Catégorie introuvable' });
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const data = await categoriesService.create(req.body);
    await logger(req, 'categories', data.id, data);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const data = await categoriesService.update(req.params.id, req.body);
    await logger(req, 'categories', data.id, data);
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await categoriesService.remove(req.params.id);
    await logger(req, 'categories', req.params.id, { action: 'suppression' });
    res.status(200).json({ message: 'Catégorie supprimée' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getById, create, update, remove };