const multer = require('multer');
const { fileFilter } = require('../services/storage.service');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 4,
    fields: 60
  },
  fileFilter
});

const resourceUpload = upload.fields([
  { name: 'cover', maxCount: 1 },
  { name: 'image', maxCount: 1 },
  { name: 'file', maxCount: 1 },
  { name: 'markingGuide', maxCount: 1 }
]);

module.exports = { resourceUpload };
