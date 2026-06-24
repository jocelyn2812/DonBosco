const express = require('express');
const router = express.Router();
const notificationsController = require('./notifications.controller');
const authMiddleware = require('../../middlewares/auth');
const roleMiddleware = require('../../middlewares/role');

router.use(authMiddleware);
router.get('/', roleMiddleware('admin'), notificationsController.getAll);
router.put('/:id/lu', roleMiddleware('admin'), notificationsController.marquerLu);

module.exports = router;