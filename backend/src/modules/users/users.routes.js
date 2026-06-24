const express = require('express');
const router = express.Router();
const usersController = require('./users.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);

router.get('/', roleMiddleware('admin'), usersController.getAll);
router.get('/:id', roleMiddleware('admin'), usersController.getById);
router.post('/', roleMiddleware('admin'), usersController.create);
router.put('/:id', roleMiddleware('admin'), usersController.update);
router.put('/:id/toggle-actif', roleMiddleware('admin'), usersController.toggleActif);
router.delete('/:id', roleMiddleware('admin'), usersController.remove);

module.exports = router;