import common from './common.js';
import auth from './auth.js';
import admin from './admin.js';
import workspace from './workspace.js';
import shared from './shared.js';
import settings from './settings.js';

const AREAS = [common, auth, admin, workspace, shared, settings];

const mergeLanguage = (lang) =>
  AREAS.reduce((acc, area) => ({ ...acc, ...(area[lang] || {}) }), {});

export const dictionaries = {
  en: mergeLanguage('en'),
  rw: mergeLanguage('rw'),
  sw: mergeLanguage('sw'),
  fr: mergeLanguage('fr'),
};
