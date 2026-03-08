const ApiError = require('../utils/ApiError');

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  throw new ApiError(403, 'Admin access required');
};

const isModerator = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'moderator')) {
    return next();
  }
  throw new ApiError(403, 'Moderator access required');
};

module.exports = { isAdmin, isModerator };
