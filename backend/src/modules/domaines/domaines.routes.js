const express = require('express');
const router = express.Router();
const domainesController = require('./domaines.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);

router.get('/', roleMiddleware('admin', 'responsable'), domainesController.getAll);
router.get('/:id', roleMiddleware('admin', 'responsable'), domainesController.getById);
router.post('/', roleMiddleware('admin', 'responsable'), domainesController.create);
router.put('/:id', roleMiddleware('admin', 'responsable'), domainesController.update);
router.delete('/:id', roleMiddleware('admin'), domainesController.remove);

module.exports = router;