import { useEffect, useRef, useState } from 'react';
import { Building2, Database, Image as ImageIcon, ImageOff, RefreshCw, Save, ShieldCheck, Upload } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import BrandLogo from '../../components/ui/BrandLogo';
import { InlineLoader } from '../../components/ui/EmptyState';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useI18n, LANGUAGES } from '../../i18n/LanguageContext';
import { THEMES } from '../../theme/ThemeContext';

const FIELDS = [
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

const LOGO_TYPES = ['image/png', 'image/jpeg'];
const LOGO_MAX_BYTES = 1024 * 1024;

export default function Settings() {
  const toast = useToast();
  const { refreshUser } = useAuth();
  const { refresh } = useSettings();
  const { t } = useI18n();
  const fileRef = useRef(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/settings')
      .then(({ data }) => {
        const source = data.data;
        const next = {};
        FIELDS.forEach((field) => {
          next[field] = source[field];
        });
        setForm(next);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const setField = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleLogoPick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) {
      toast.error(t('settings.logoType'), t('settings.logoHint'));
      return;
    }
    if (file.size > LOGO_MAX_BYTES) {
      toast.error(t('settings.logoTooLarge'), t('settings.logoHint'));
      return;
    }
    const payload = new FormData();
    payload.append('logo', file);
    setUploading(true);
    try {
      const { data } = await api.post('/uploads/logo', payload);
      const logoUrl = data.data.logoUrl;
      setForm((current) => ({ ...current, logoUrl }));
      toast.success(t('settings.logoUploaded'), t('settings.logoUploadedText'));
    } catch (err) {
      toast.error(t('settings.logoUploadError'), getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error(t('settings.invalidEmailTitle'), t('settings.invalidEmailText'));
      return;
    }
    const retention = Number(form.visitRetentionDays);
    if (!Number.isFinite(retention) || retention < 30 || retention > 3650) {
      toast.error(t('settings.invalidRetentionTitle'), t('settings.invalidRetentionText'));
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.patch('/settings', { ...form, visitRetentionDays: retention });
      toast.success(t('settings.savedTitle'), t('settings.savedText'));
      setForm((current) => ({ ...current, ...data.data }));
      await refresh();
      refreshUser();
    } catch (err) {
      toast.error(t('settings.saveErrorTitle'), getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <InlineLoader label={t('settings.loading')} />
      </Card>
    );
  }

  if (error || !form) {
    return (
      <Card>
        <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">{error || t('settings.unavailable')}</p>
      </Card>
    );
  }

  const schoolLabel = form.shortName || form.schoolName;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('settings.eyebrow')}
        title={t('settings.title')}
        description={t('settings.description')}
        actions={
          <Button type="submit" form="settings-form" loading={saving}>
            <Save className="h-4 w-4" /> {t('settings.saveSettings')}
          </Button>
        }
      />

      <form id="settings-form" onSubmit={submit} className="grid gap-5 lg:grid-cols-[1fr_340px]" noValidate>
        <div className="space-y-5">
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-50 text-gold-700 dark:bg-gold-500/15 dark:text-gold-300">
                <ImageIcon className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">{t('settings.brandingTitle')}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('settings.brandingHint')}</p>
              </div>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/40">
                <BrandLogo size="xl" tone="light" src={form.logoUrl} name={schoolLabel} />
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {t('settings.previewBranding')}
                </p>
              </div>
              <div className="min-w-0 flex-1 space-y-3">
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{t('settings.logoTitle')}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t('settings.logoHint')}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept={LOGO_TYPES.join(',')}
                    onChange={handleLogoPick}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileRef.current?.click()}
                    loading={uploading}
                  >
                    <Upload className="h-4 w-4" />
                    {form.logoUrl ? t('settings.replaceLogo') : t('settings.uploadLogo')}
                  </Button>
                  {form.logoUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setForm((current) => ({ ...current, logoUrl: '' }))}
                    >
                      {t('settings.removeLogo')}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 dark:border-slate-800">
              <Select label={t('settings.defaultLanguage')} value={form.defaultLanguage || 'en'} onChange={setField('defaultLanguage')}>
                {LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.native}
                  </option>
                ))}
              </Select>
              <Select label={t('settings.defaultTheme')} value={form.defaultTheme || 'system'} onChange={setField('defaultTheme')}>
                {THEMES.map((theme) => (
                  <option key={theme.code} value={theme.code}>
                    {t(theme.labelKey)}
                  </option>
                ))}
              </Select>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t('settings.defaultsNote')}</p>
          </Card>

          <Card>
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-50 text-navy-700 dark:bg-navy-900/60 dark:text-navy-200">
                <Building2 className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">{t('settings.identityTitle')}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('settings.identityHint')}</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={t('settings.schoolName')} required value={form.schoolName || ''} onChange={setField('schoolName')} />
              <Input label={t('settings.shortName')} value={form.shortName || ''} onChange={setField('shortName')} />
              <Input label={t('settings.motto')} value={form.motto || ''} onChange={setField('motto')} className="sm:col-span-2" />
            </div>
          </Card>

          <Card>
            <h2 className="mb-4 font-display text-sm font-bold text-slate-900 dark:text-white">{t('settings.contactTitle')}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={t('settings.phone')} value={form.phone || ''} onChange={setField('phone')} placeholder="+250 …" />
              <Input label={t('settings.email')} type="email" value={form.email || ''} onChange={setField('email')} />
              <Input label={t('settings.website')} value={form.website || ''} onChange={setField('website')} placeholder="www.example.rw" />
              <Input label={t('settings.address')} value={form.address || ''} onChange={setField('address')} />
            </div>
          </Card>

          <Card>
            <h2 className="mb-4 font-display text-sm font-bold text-slate-900 dark:text-white">{t('settings.badgeSection')}</h2>
            <Textarea
              label={t('settings.badgeNote')}
              rows={3}
              value={form.badgeNote || ''}
              onChange={setField('badgeNote')}
              maxLength={300}
              hint={t('settings.badgeNoteHint')}
            />
            <label className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
              <input
                type="checkbox"
                checked={Boolean(form.allowVisitorPhotos)}
                onChange={setField('allowVisitorPhotos')}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy-700 focus:ring-navy-500 dark:border-slate-600 dark:bg-slate-800"
              />
              <span>
                <span className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                  <ImageOff className="h-3.5 w-3.5" /> {t('settings.allowPhotos')}
                </span>
                {t('settings.allowPhotosText')}
              </span>
            </label>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <div className="flex items-center gap-2">
              <BrandLogo size="md" tone="plain" src={form.logoUrl} name={schoolLabel} />
              <div className="min-w-0">
                <p className="truncate font-display text-xs font-bold uppercase tracking-wide text-slate-900 dark:text-slate-100">
                  {schoolLabel || 'MUBUGA TSS'}
                </p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                  {t('settings.previewPass')}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{form.motto}</p>
            <div className="mt-3 rounded-lg bg-slate-50 p-3 text-[10px] leading-relaxed text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              {form.badgeNote}
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">{t('settings.previewNote')}</p>
          </Card>

          <Card>
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300">
                <Database className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">{t('settings.retentionTitle')}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('settings.retentionSubtitle')}</p>
              </div>
            </div>
            <Input
              label={t('settings.retentionLabel')}
              type="number"
              min={30}
              max={3650}
              value={form.visitRetentionDays ?? 365}
              onChange={setField('visitRetentionDays')}
              hint={t('settings.retentionHint')}
            />
            <p className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-600 dark:text-navy-400" />
              {t('settings.retentionNote')}
            </p>
          </Card>

          <Card>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">{t('settings.securityTitle')}</h2>
            <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              <li>• {t('settings.security1')}</li>
              <li>• {t('settings.security2')}</li>
              <li>• {t('settings.security3')}</li>
              <li>• {t('settings.security4')}</li>
            </ul>
          </Card>
        </div>

        <div className="flex flex-wrap justify-end gap-2 lg:col-span-2">
          <Button type="button" variant="outline" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4" /> {t('settings.discard')}
          </Button>
          <Button type="submit" loading={saving}>
            <Save className="h-4 w-4" /> {t('settings.saveSettings')}
          </Button>
        </div>
      </form>
    </div>
  );
}
