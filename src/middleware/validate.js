const HttpError = require('../utils/HttpError');

function validateBody(validator, options) {
  return (req, res, next) => {
    const body = req.body;
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      return next(new HttpError(400, 'Request body must be a JSON object'));
    }

    const { errors, data } = validator(body, options);
    if (errors.length > 0) {
      return next(new HttpError(400, 'Validation failed', { details: errors }));
    }

    req.validatedBody = data;
    next();
  };
}

module.exports = validateBody;
