const express = require('express');
const router = express.Router();
const mouvementsController = require('./mouvements.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);

router.get('/', mouvementsController.getAll);
router.get('/materiel/:id', mouvementsController.getByMateriel);
router.post('/', mouvementsController.create); // accessible aux 3 rôles
router.put('/:id/valider', roleMiddleware('admin'), mouvementsController.valider);

module.exports = router;