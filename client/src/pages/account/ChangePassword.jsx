import { useState } from 'react';
import { KeyRound, LockKeyhole, ShieldCheck } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useI18n } from '../../i18n/LanguageContext';

export default function ChangePassword() {
  const { t } = useI18n();
  const toast = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (newPassword.length < 8) {
      setError(t('account.errorTooShort'));
      return;
    }
    if (newPassword !== confirm) {
      setError(t('account.errorMismatch'));
      return;
    }
    if (newPassword === currentPassword) {
      setError(t('account.errorSame'));
      return;
    }
    setSaving(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      toast.success(t('account.passwordUpdated'), t('account.passwordUpdatedToast'));
      setCurrentPassword('');
      setNewPassword('');
      setConfirm('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('account.changePasswordEyebrow')}
        title={t('account.changePasswordTitle')}
        description={t('account.changePasswordDescription')}
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card>
          <form onSubmit={submit} className="space-y-4" noValidate>
            <Input
              label={t('account.currentPassword')}
              type="password"
              icon={LockKeyhole}
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
            <Input
              label={t('account.newPassword')}
              type="password"
              icon={KeyRound}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              placeholder={t('account.newPasswordPlaceholder')}
              required
            />
            <Input
              label={t('account.confirmNewPassword')}
              type="password"
              icon={KeyRound}
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              autoComplete="new-password"
              required
            />
            {error && (
              <p
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                role="alert"
              >
                {error}
              </p>
            )}
            <div className="flex justify-end pt-1">
              <Button type="submit" loading={saving}>
                {t('account.updatePassword')}
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <h2 className="flex items-center gap-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="h-4 w-4 text-navy-600 dark:text-gold-400" /> {t('account.guidanceTitle')}
          </h2>
          <ul className="mt-3 space-y-2.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            <li>• {t('account.guidance1')}</li>
            <li>• {t('account.guidance2')}</li>
            <li>• {t('account.guidance3')}</li>
            <li>• {t('account.guidance4')}</li>
            <li>• {t('account.guidance5')}</li>
          </ul>
          <p className="mt-4 rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            {t('account.auditNote')}
          </p>
        </Card>
      </div>
    </div>
  );
}
