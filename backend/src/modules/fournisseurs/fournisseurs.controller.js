const fournisseursService = require('./fournisseurs.service');
const logger = require('../../middlewares/logger');

const getAll = async (req, res) => {
  try {
    const data = await fournisseursService.getAll();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const data = await fournisseursService.getById(req.params.id);
    if (!data) return res.status(404).json({ message: 'Fournisseur introuvable' });
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const data = await fournisseursService.create(req.body);
    await logger(req, 'fournisseurs', data.id, data);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const data = await fournisseursService.update(req.params.id, req.body);
    await logger(req, 'fournisseurs', data.id, data);
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await fournisseursService.remove(req.params.id);
    await logger(req, 'fournisseurs', req.params.id, { action: 'suppression' });
    res.status(200).json({ message: 'Fournisseur supprimé' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getById, create, update, remove };