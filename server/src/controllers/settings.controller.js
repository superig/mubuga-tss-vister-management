import Setting from '../models/Setting.js';
import { recordAudit } from '../services/auditService.js';

const EDITABLE_FIELDS = [
  'schoolName',
  'shortName',
  'logoUrl',
  'motto',
  'address',
  'phone',
  'email',
  'website',
  'badgeNote',
  'allowVisitorPhotos',
  'visitRetentionDays',
  'defaultLanguage',
  'defaultTheme',
];

export async function getSettings(req, res) {
  const settings = await Setting.getSettings();
  res.json({ data: settings });
}

export async function updateSettings(req, res) {
  const settings = await Setting.getSettings();
  const changed = [];

  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined && settings[field] !== req.body[field]) {
      settings[field] = req.body[field];
      changed.push(field);
    }
  }

  settings.updatedBy = req.user._id;
  await settings.save();

  await recordAudit({
    req,
    action: 'SETTINGS_UPDATE',
    description: changed.length
      ? `Updated system settings: ${changed.join(', ')}`
      : 'Saved system settings without changes',
    meta: { changed },
  });

  res.json({ data: settings });
}

export async function getPublicSettings(req, res) {
  const settings = await Setting.getSettings();
  res.json({
    data: {
      schoolName: settings.schoolName,
      shortName: settings.shortName,
      logoUrl: settings.logoUrl,
      motto: settings.motto,
      address: settings.address,
      phone: settings.phone,
      email: settings.email,
      website: settings.website,
      allowVisitorPhotos: settings.allowVisitorPhotos,
      defaultLanguage: settings.defaultLanguage,
      defaultTheme: settings.defaultTheme,
    },
  });
}
