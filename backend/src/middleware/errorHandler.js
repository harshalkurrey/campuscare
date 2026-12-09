const multer = require('multer');

function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

function errorHandler(err, req, res, _next) {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON request body' });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'Uploaded file exceeds the 5MB maximum file size limit',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        error: 'Too many files uploaded (maximum 5 files allowed at once)',
      });
    }
    return res.status(400).json({ error: err.message || 'File upload failed' });
  }

  if (err && err.code === 'P2002') {
    return res.status(409).json({
      error: 'A record with that unique value already exists',
    });
  }

  if (err && err.code === 'P2025') {
    return res.status(404).json({ error: 'Requested record was not found' });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

  if (statusCode >= 500) {
    console.error('[ErrorHandler]', err);
  }

  return res.status(statusCode).json({ error: message });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
