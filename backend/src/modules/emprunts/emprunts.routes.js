const express = require('express');
const router = express.Router();
const empruntsController = require('./emprunts.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);

router.get('/', empruntsController.getAll);
router.get('/en-retard', empruntsController.getEnRetard);
router.post('/', empruntsController.create);
router.put('/:id/retour', roleMiddleware('admin', 'responsable'), empruntsController.retour);
router.put('/:id/valider', roleMiddleware('admin'), empruntsController.valider);

module.exports = router;