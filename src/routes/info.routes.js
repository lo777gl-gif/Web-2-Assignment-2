const express = require('express');
const { info } = require('../controllers/info.controller');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router.route('/').get(info).all(methodNotAllowed('GET'));

module.exports = router;
