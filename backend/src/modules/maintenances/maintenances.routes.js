const express = require('express');
const router = express.Router();
const maintenancesController = require('./maintenances.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);

router.get('/', roleMiddleware('admin', 'responsable'), maintenancesController.getAll);
router.post('/', roleMiddleware('admin', 'responsable'), maintenancesController.create);
router.put('/:id/statut', roleMiddleware('admin', 'responsable'), maintenancesController.updateStatut);

module.exports = router;