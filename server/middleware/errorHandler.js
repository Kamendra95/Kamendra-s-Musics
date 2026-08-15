const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Not found - ${req.originalUrl}`));
};

const errorHandler = (err, req, res, next) => {
  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Server error';

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors || {})
      .map((e) => e.message)
      .join(', ');
  }
  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id';
  }
  if (err.code === 11000) {
    status = 400;
    message = 'Duplicate value — this record already exists.';
  }
  if (err.name === 'MulterError') {
    status = 400;
    if (err.code === 'LIMIT_FILE_SIZE') message = 'File too large. Check the allowed size limit.';
    else message = `Upload error: ${err.message}`;
  }

  if (err.status) status = err.status;

  res.status(status).json({ message, error: process.env.NODE_ENV === 'production' ? undefined : err.stack });
};

module.exports = { notFound, errorHandler };
