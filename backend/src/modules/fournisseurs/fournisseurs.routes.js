const express = require('express');
const router = express.Router();
const fournisseursController = require('./fournisseurs.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);

router.get('/', roleMiddleware('admin', 'responsable'), fournisseursController.getAll);
router.get('/:id', roleMiddleware('admin', 'responsable'), fournisseursController.getById);
router.post('/', roleMiddleware('admin', 'responsable'), fournisseursController.create);
router.put('/:id', roleMiddleware('admin', 'responsable'), fournisseursController.update);
router.delete('/:id', roleMiddleware('admin'), fournisseursController.remove);

module.exports = router;