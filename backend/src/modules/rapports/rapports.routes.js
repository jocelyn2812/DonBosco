const express = require('express');
const router = express.Router();
const rapportsController = require('./rapports.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);

router.get('/inventaire', rapportsController.getInventaire);
router.get('/mouvements', rapportsController.getMouvements);
router.get('/export/pdf', roleMiddleware('admin', 'responsable'), rapportsController.exportPDF);
router.get('/export/excel', roleMiddleware('admin', 'responsable'), rapportsController.exportExcel);

module.exports = router;