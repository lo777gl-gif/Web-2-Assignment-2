const express = require('express');
const controller = require('../controllers/songs.controller');
const Song = require('../models/songs.model');
const validateBody = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router
  .route('/')
  .get(controller.list)
  .post(validateBody(Song.validate), controller.create)
  .all(methodNotAllowed('GET, POST'));

router
  .route('/:id')
  .get(controller.getOne)
  .put(validateBody(Song.validate), controller.replace)
  .patch(validateBody(Song.validate, { partial: true }), controller.update)
  .delete(controller.remove)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

module.exports = router;
