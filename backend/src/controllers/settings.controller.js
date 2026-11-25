const prisma = require('../config/prisma');
const { asyncHandler } = require('../utils/asyncHandler');
const { storeFile } = require('../services/storage.service');
const { cleanText, cleanRichText, cleanUrl, cleanEmail } = require('../utils/sanitize');
const { logAdminActivity } = require('../utils/activity');

const ALLOWED_SETTINGS = new Set([
  'siteName', 'tagline', 'founder', 'phone', 'location', 'contactEmail', 'about',
  'mission', 'vision', 'facebook', 'twitter', 'instagram', 'youtube', 'linkedin',
  'seoTitle', 'seoDescription', 'relatedContent', 'logoUrl', 'footerLinks',
  'privacyPolicy', 'termsOfUse', 'homepageSections', 'footerNote', 'address',
  'mapUrl', 'whatsapp', 'adRpm', 'adsenseClient', 'adsenseSlot', 'monetizationNote',
  'projectName', 'portfolioUrl'
]);

const RICH_SETTINGS = new Set(['about', 'privacyPolicy', 'termsOfUse']);
const URL_SETTINGS = new Set(['facebook', 'twitter', 'instagram', 'youtube', 'linkedin', 'logoUrl', 'mapUrl', 'portfolioUrl']);
const JSON_SETTINGS = new Set(['relatedContent', 'footerLinks', 'homepageSections']);

const list = asyncHandler(async (req, res) => {
  const rows = await prisma.websiteSetting.findMany({ orderBy: { key: 'asc' } });
  res.json({ success: true, items: rows, settings: Object.fromEntries(rows.map((row) => [row.key, row.value])) });
});

function normalizeSetting(key, value) {
  const raw = value === undefined || value === null ? '' : String(value);
  if (RICH_SETTINGS.has(key)) return cleanRichText(raw, 100000);
  if (URL_SETTINGS.has(key)) return cleanUrl(raw) || '';
  if (key === 'contactEmail') return cleanEmail(raw) || '';
  if (JSON_SETTINGS.has(key)) {
    if (!raw.trim()) return '[]';
    try {
      JSON.parse(raw);
      return raw.slice(0, 50000);
    } catch {
      throw Object.assign(new Error(`${key} must contain valid JSON.`), { statusCode: 400 });
    }
  }
  return cleanText(raw, 5000);
}

const update = asyncHandler(async (req, res) => {
  const input = req.body?.settings;
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return res.status(400).json({ success: false, message: 'Settings object is required.' });
  }

  const entries = Object.entries(input).filter(([key]) => ALLOWED_SETTINGS.has(key));
  if (!entries.length) {
    return res.status(400).json({ success: false, message: 'No supported settings were submitted.' });
  }

  const normalized = entries.map(([key, value]) => [key, normalizeSetting(key, value)]);
  const results = [];
  for (const [key, value] of normalized) {
    results.push(await prisma.websiteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value }
    }));
  }

  await logAdminActivity({
    adminId: req.admin.id,
    action: 'UPDATE_SETTINGS',
    entityType: 'WebsiteSetting',
    details: { keys: normalized.map(([key]) => key) },
    ipAddress: req.ip
  });

  res.json({
    success: true,
    message: 'Website settings saved.',
    settings: Object.fromEntries(results.map((row) => [row.key, row.value]))
  });
});

const uploadLogo = asyncHandler(async (req, res) => {
  const file = req.files?.image?.[0] || req.files?.cover?.[0];
  if (!file) return res.status(400).json({ success: false, message: 'Choose a logo image to upload.' });

  const logoUrl = await storeFile(file);
  await prisma.websiteSetting.upsert({
    where: { key: 'logoUrl' },
    update: { value: logoUrl },
    create: { key: 'logoUrl', value: logoUrl }
  });
  await logAdminActivity({
    adminId: req.admin.id,
    action: 'UPDATE_LOGO',
    entityType: 'WebsiteSetting',
    details: { key: 'logoUrl' },
    ipAddress: req.ip
  });

  res.json({ success: true, message: 'Logo updated.', logoUrl });
});

module.exports = { list, update, uploadLogo };
