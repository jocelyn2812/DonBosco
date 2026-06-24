const express = require('express');
const router = express.Router();
const categoriesController = require('./categories.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);

router.get('/', roleMiddleware('admin', 'responsable'), categoriesController.getAll);
router.get('/:id', roleMiddleware('admin', 'responsable'), categoriesController.getById);
router.post('/', roleMiddleware('admin', 'responsable'), categoriesController.create);
router.put('/:id', roleMiddleware('admin', 'responsable'), categoriesController.update);
router.delete('/:id', roleMiddleware('admin'), categoriesController.remove);

module.exports = router;