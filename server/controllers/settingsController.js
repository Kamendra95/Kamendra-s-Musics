const { model } = require('../models');

const DEFAULT_SETTINGS = {
  siteName: "Kamendra's Songs",
  logo: '/images/logo.svg',
  themeColor: '#ff2d2d',
  heroTitle: "Kamendra's Songs",
  heroSubtitle: 'Listen. Relax. Repeat.',
  heroText: 'Your personal collection of Bhojpuri, Bollywood and romantic music.',
  footerText: "© Kamendra's Songs. All rights reserved.",
  contactEmail: '',
  contactPhone: '',
  contactAddress: '',
  social: {
    facebook: '',
    instagram: '',
    youtube: '',
    twitter: '',
  },
};

function normalizeSettings(obj) {
  return { ...DEFAULT_SETTINGS, ...(obj || {}) };
}

async function getSettings(req, res, next) {
  try {
    const Setting = model('Setting');
    const doc = await Setting.findOne({ key: 'site' });
    res.json({ settings: doc ? normalizeSettings(doc.value) : DEFAULT_SETTINGS });
  } catch (err) {
    next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const Setting = model('Setting');
    const body = req.body || {};
    const cleaned = {};
    const copy = (keys) => keys.forEach((k) => { if (body[k] !== undefined) cleaned[k] = body[k]; });
    copy(['siteName', 'logo', 'themeColor', 'heroTitle', 'heroSubtitle', 'heroText', 'footerText', 'contactEmail', 'contactPhone', 'contactAddress']);
    if (body.social && typeof body.social === 'object') {
      cleaned.social = { ...DEFAULT_SETTINGS.social, ...body.social };
    }
    const nextSettings = normalizeSettings(cleaned);

    const existing = await Setting.findOne({ key: 'site' });
    if (existing) {
      await Setting.findByIdAndUpdate(existing._id, { $set: { value: nextSettings } }, { new: true });
    } else {
      await Setting.create({ key: 'site', value: nextSettings });
    }
    res.json({ settings: nextSettings, message: 'Settings saved successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getSettings, updateSettings, DEFAULT_SETTINGS };