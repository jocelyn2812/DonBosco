const usersService = require('./users.service');
const logger = require('../../middlewares/logger');

const getAll = async (req, res) => {
  try {
    const users = await usersService.getAll();
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const user = await usersService.getById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const user = await usersService.create(req.body);
    await logger(req, 'users', user.id, user);
    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const user = await usersService.update(req.params.id, req.body);
    await logger(req, 'users', user.id, user);
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await usersService.remove(req.params.id);
    await logger(req, 'users', req.params.id, { action: 'désactivation' });
    res.status(200).json({ message: 'Utilisateur désactivé' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const toggleActif = async (req, res) => {
  try {
    const { actif } = req.body;
    const user = await usersService.toggleActif(req.params.id, actif);
    await logger(req, 'users', user.id, { action: actif ? 'activation' : 'suspension' });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getById, create, update, remove, toggleActif };