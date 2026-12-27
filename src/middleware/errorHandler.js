const HttpError = require('../utils/HttpError');

// Four arguments: this is how Express recognises an error-handling middleware.
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === 'entity.parse.failed') {
    err = new HttpError(400, 'Invalid JSON in request body');
  }

  if (err instanceof HttpError) {
    const body = { error: { status: err.status, message: err.message } };
    if (err.details) {
      body.error.details = err.details;
    }
    if (err.headers) {
      res.set(err.headers);
    }
    return res.status(err.status).json(body);
  }

  console.error(err);
  res.status(500).json({
    error: { status: 500, message: 'Internal server error', requestId: req.id },
  });
}

module.exports = errorHandler;
