const HttpError = require('../utils/HttpError');

function methodNotAllowed(allowedMethods) {
  return (req, res, next) => {
    next(new HttpError(405, 'Method not allowed', { headers: { Allow: allowedMethods } }));
  };
}

module.exports = methodNotAllowed;
