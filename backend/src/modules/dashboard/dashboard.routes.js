const express = require('express');
const router = express.Router();
const dashboardController = require('./dashboard.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);

router.get('/stats', roleMiddleware('admin', 'responsable'), dashboardController.getStats);
router.get('/alertes', roleMiddleware('admin', 'responsable'), dashboardController.getAlertes);
router.get('/activite-recente', roleMiddleware('admin', 'responsable'), dashboardController.getActiviteRecente);
router.get('/graphiques', roleMiddleware('admin', 'responsable'), dashboardController.getStatsGraphiques);

module.exports = router;