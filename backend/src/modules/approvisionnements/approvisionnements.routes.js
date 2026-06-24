const express = require('express');
const router = express.Router();
const approvisController = require('./approvisionnements.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);

router.get('/', approvisController.getAll);
router.get('/:id/details', approvisController.getDetails);
router.post('/', roleMiddleware('admin', 'responsable'), approvisController.create);
router.put('/:id/statut', roleMiddleware('admin', 'responsable'), approvisController.updateStatut);

module.exports = router;