const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const cloudinary = require('../config/cloudinary');
const env = require('../config/env');

const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');

const EXTENSIONS = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

const IMAGE_FIELDS = new Set(['cover', 'image']);
const DOCUMENT_FIELDS = new Set(['file', 'markingGuide']);

function isImage(file) {
  return IMAGE_FIELDS.has(file.fieldname) || String(file.mimetype).startsWith('image/');
}

function fileFilter(req, file, callback) {
  const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.mimetype)) {
    return callback(new Error('Unsupported file type. Upload a PDF, JPG, PNG or WebP file.'));
  }

  if (IMAGE_FIELDS.has(file.fieldname) && !String(file.mimetype).startsWith('image/')) {
    return callback(new Error(`${file.fieldname} must be an image.`));
  }

  if (DOCUMENT_FIELDS.has(file.fieldname) && !isImage(file) && file.mimetype !== 'application/pdf') {
    return callback(new Error(`${file.fieldname} must be a PDF document.`));
  }

  return callback(null, true);
}

async function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: env.cloudinary.folder,
      resource_type: 'auto'
    };
    if (isImage(file)) {
      uploadOptions.transformation = [{ width: 1200, crop: 'limit', quality: 'auto' }];
    }

    const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error) return reject(error);
      return resolve(result.secure_url);
    });
    stream.end(file.buffer);
  });
}

async function saveLocally(file) {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const extension = EXTENSIONS[file.mimetype] || '';
  const filename = `${Date.now()}-${crypto.randomBytes(12).toString('hex')}${extension}`;
  await fs.writeFile(path.join(UPLOAD_DIR, filename), file.buffer);
  return `${env.apiBaseUrl}/uploads/${filename}`;
}

async function storeFile(file) {
  if (!file) return null;
  if (isImage(file) && file.size > 5 * 1024 * 1024) {
    throw Object.assign(new Error('Images must be smaller than 5 MB.'), { statusCode: 400 });
  }
  if (env.cloudinary.enabled) {
    return uploadToCloudinary(file);
  }
  return saveLocally(file);
}

module.exports = {
  UPLOAD_DIR,
  fileFilter,
  isImage,
  storeFile
};
