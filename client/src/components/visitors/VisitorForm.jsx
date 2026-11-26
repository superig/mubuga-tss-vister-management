import { useEffect, useRef, useState } from 'react';
import { Camera, Loader2, ShieldCheck, Trash2, TriangleAlert } from 'lucide-react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import { ID_TYPES } from '../../utils/constants';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useI18n } from '../../i18n/LanguageContext';

const EMPTY = {
  fullName: '',
  phone: '',
  email: '',
  organization: '',
  identificationType: '',
  identificationReference: '',
};

export default function VisitorForm({ initial, onSubmit, submitting = false, allowPhotos = true, submitLabel, onCancel }) {
  const toast = useToast();
  const { t } = useI18n();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [photo, setPhoto] = useState(initial?.photo || '');
  const [photoConsent, setPhotoConsent] = useState(Boolean(initial?.photoConsent && initial?.photo));
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({ ...EMPTY, ...initial });
    setPhoto(initial?.photo || '');
    setPhotoConsent(Boolean(initial?.photoConsent && initial?.photo));
    setErrors({});
  }, [
    initial?._id,
    initial?.fullName,
    initial?.phone,
    initial?.email,
    initial?.organization,
    initial?.identificationType,
    initial?.identificationReference,
    initial?.photo,
  ]);

  const idTypeLabel = (type) => {
    const key = 'idTypes.' + type.value;
    const label = t(key);
    return label === key ? type.label : label;
  };

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (String(form.fullName).trim().length < 2) next.fullName = t('visitorForm.validationFullName');
    if (!/^\+?[0-9\s()-]{7,20}$/.test(String(form.phone).trim())) next.phone = t('visitorForm.validationPhone');
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t('visitorForm.validationEmail');
    if (photo && !photoConsent) next.photoConsent = t('visitorForm.validationConsent');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error(t('visitorForm.unsupportedImage'), t('visitorForm.unsupportedImageMessage'));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error(t('visitorForm.imageTooLarge'), t('visitorForm.imageTooLargeMessage'));
      return;
    }
    const body = new FormData();
    body.append('photo', file);
    setUploading(true);
    try {
      const { data } = await api.post('/uploads/visitor-photo', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPhoto(data.data.photo);
      setPhotoConsent(false);
      setErrors((current) => ({ ...current, photoConsent: undefined }));
    } catch (error) {
      toast.error(t('visitorForm.uploadFailed'), getErrorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    onSubmit({
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      organization: form.organization.trim(),
      identificationType: form.identificationType || null,
      identificationReference: form.identificationReference.trim(),
      photo,
      photoConsent,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t('visitorForm.fullName')}
          required
          value={form.fullName}
          onChange={setField('fullName')}
          placeholder={t('visitorForm.fullNamePlaceholder')}
          error={errors.fullName}
          autoComplete="name"
        />
        <Input
          label={t('visitorForm.phone')}
          required
          value={form.phone}
          onChange={setField('phone')}
          placeholder={t('visitorForm.phonePlaceholder')}
          error={errors.phone}
          autoComplete="tel"
        />
        <Input
          label={t('visitorForm.email')}
          type="email"
          value={form.email}
          onChange={setField('email')}
          placeholder={t('visitorForm.emailPlaceholder')}
          error={errors.email}
          autoComplete="email"
        />
        <Input
          label={t('visitorForm.organization')}
          value={form.organization}
          onChange={setField('organization')}
          placeholder={t('visitorForm.organizationPlaceholder')}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="mb-3 flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-navy-600 dark:text-navy-300" />
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t('visitorForm.identificationNote')}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label={t('visitorForm.idType')}
            value={form.identificationType}
            onChange={setField('identificationType')}
          >
            <option value="">{t('visitorForm.idTypeNotRecorded')}</option>
            {ID_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {idTypeLabel(type)}
              </option>
            ))}
          </Select>
          <Input
            label={t('visitorForm.idReference')}
            value={form.identificationReference}
            onChange={setField('identificationReference')}
            placeholder={t('visitorForm.idReferencePlaceholder')}
            maxLength={60}
          />
        </div>
      </div>

      {allowPhotos && (
        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
              {photo ? (
                <img src={photo} alt={t('common.visitor')} className="h-full w-full object-cover" />
              ) : (
                <Camera className="h-6 w-6" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{t('visitorForm.photoTitle')}</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{t('visitorForm.photoHint')}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  loading={uploading}
                  onClick={() => fileRef.current?.click()}
                  type="button"
                >
                  {photo ? t('visitorForm.replacePhoto') : t('visitorForm.uploadPhoto')}
                </Button>
                {photo && (
                  <Button
                    variant="ghost"
                    size="sm"
                    type="button"
                    onClick={() => {
                      setPhoto('');
                      setPhotoConsent(false);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> {t('visitorForm.removePhoto')}
                  </Button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFile}
              />
            </div>
          </div>
          {photo && (
            <label className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              <input
                type="checkbox"
                checked={photoConsent}
                onChange={(event) => {
                  setPhotoConsent(event.target.checked);
                  setErrors((current) => ({ ...current, photoConsent: undefined }));
                }}
                className="mt-0.5 h-4 w-4 rounded border-amber-400 text-amber-600 focus:ring-amber-500 dark:border-amber-600 dark:bg-slate-900 dark:focus:ring-amber-500/40"
              />
              <span>{t('visitorForm.consentLabel')}</span>
            </label>
          )}
          {errors.photoConsent && (
            <p className="mt-2 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              <TriangleAlert className="h-3.5 w-3.5" /> {errors.photoConsent}
            </p>
          )}
          {uploading && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> {t('visitorForm.uploading')}
            </p>
          )}
        </div>
      )}

      <div className="flex justify-end gap-2.5 pt-1">
        {onCancel && (
          <Button variant="outline" onClick={onCancel} type="button" disabled={submitting}>
            {t('visitorForm.cancel')}
          </Button>
        )}
        <Button type="submit" loading={submitting} disabled={uploading}>
          {submitLabel ?? t('visitorForm.submit')}
        </Button>
      </div>
    </form>
  );
}
