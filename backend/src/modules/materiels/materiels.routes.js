const express = require('express');
const router = express.Router();
const materielsController = require('./materiels.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);

// Lecture accessible à tous les rôles (nécessaire pour les selects emprunt/mouvement)
router.get('/', materielsController.getAll);
router.get('/:id', materielsController.getById);

// Écriture réservée admin/responsable
router.post('/', roleMiddleware('admin', 'responsable'), materielsController.create);
router.put('/:id', roleMiddleware('admin', 'responsable'), materielsController.update);
router.delete('/:id', roleMiddleware('admin'), materielsController.remove);

module.exports = router;