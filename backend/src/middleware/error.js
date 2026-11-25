function notFound(req, res) {
  res.status(404).json({ success: false, message: 'The requested endpoint was not found.' });
}

function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  if (res.headersSent) return;

  if (error.name === 'ZodError' || Array.isArray(error.issues)) {
    const message = error.issues?.[0]?.message || 'Please check the information you submitted.';
    return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message });
  }

  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File is too large. PDFs may be up to 25 MB and images up to 5 MB.' });
  }

  if (error.code === 'LIMIT_FILE_COUNT' || error.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ success: false, message: 'Too many files or an unsupported upload field was submitted.' });
  }

  if (error.code === 'P2002') {
    return res.status(409).json({ success: false, message: 'A record with that unique value already exists.' });
  }

  if (error.code === 'P2025') {
    return res.status(404).json({ success: false, message: 'The requested record was not found.' });
  }

  if (error.code === 'P2003') {
    return res.status(400).json({ success: false, message: 'A related record is missing or still in use.' });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON request body.' });
  }

  const statusCode = error.statusCode || 500;
  if (statusCode >= 500) {
    console.error(`[${new Date().toISOString()}]`, error);
  }

  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? 'Something went wrong on the server. Please try again.' : error.message
  });
}

module.exports = { notFound, errorHandler };
