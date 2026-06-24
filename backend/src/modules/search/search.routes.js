const express = require('express');
const router = express.Router();
const searchController = require('./search.controller');
const authMiddleware = require('../../middlewares/auth');

router.use(authMiddleware);
router.get('/', searchController.search);

module.exports = router;