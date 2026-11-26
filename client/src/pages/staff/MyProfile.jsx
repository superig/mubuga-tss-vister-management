import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, IdCard, KeyRound, Mail, Phone, RefreshCw, Save, ShieldCheck, UserCircle } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { InlineLoader } from '../../components/ui/EmptyState';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/LanguageContext';

export default function MyProfile() {
  const { t } = useI18n();
  const toast = useToast();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    api
      .get('/staff/me')
      .then(({ data }) => {
        setProfile(data.data);
        setPhone(data.data.phone || '');
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const savePhone = async (event) => {
    event.preventDefault();
    if (!/^\+?[0-9\s()-]{7,20}$/.test(phone.trim())) {
      toast.error(t('staff.checkPhone'), t('staff.checkPhoneMessage'));
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.patch('/staff/me', { phone: phone.trim() });
      setProfile(data.data);
      toast.success(t('staff.contactUpdated'), t('staff.contactUpdatedToast'));
    } catch (err) {
      toast.error(t('staff.couldNotSaveDetails'), getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('staff.profileEyebrow')}
        title={t('staff.profileTitle')}
        description={t('staff.profileDescription')}
        actions={
          <Button variant="outline" onClick={load}>
            <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
          </Button>
        }
      />

      {loading ? (
        <Card>
          <InlineLoader label={t('staff.loadingProfile')} />
        </Card>
      ) : error ? (
        <Card>
          <div className="py-10 text-center">
            <UserCircle className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
            <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
              {t('staff.profileUnavailable')}
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{error}</p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <Card>
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <Avatar name={profile.fullName} size="xl" className="bg-navy-900" />
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {profile.fullName}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{profile.jobTitle}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge
                      className="bg-navy-50 text-navy-700 ring-1 ring-inset ring-navy-600/20 dark:bg-navy-900/60 dark:text-navy-200 dark:ring-navy-500/30"
                      dot
                      dotClass="bg-emerald-500"
                    >
                      {profile.isActive ? t('staff.activeStaffMember') : t('staff.inactive')}
                    </Badge>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <Building2 className="h-3 w-3" /> {profile.department?.name || t('staff.noDepartment')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      {t('common.email')}
                    </p>
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{profile.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      {t('common.phone')}
                    </p>
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{profile.phone}</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {t('staff.updateContactDetails')}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t('staff.updateContactNote')}</p>
              <form onSubmit={savePhone} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end" noValidate>
                <Input
                  label={t('staff.phoneNumber')}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+250 788 000 000"
                  icon={Phone}
                  className="sm:flex-1"
                />
                <Button type="submit" loading={saving}>
                  <Save className="h-4 w-4" /> {t('staff.savePhone')}
                </Button>
              </form>
            </Card>
          </div>

          <div className="space-y-5">
            <Card>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {t('staff.accountSection')}
              </h2>
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">{t('staff.signInEmail')}</span>
                  <span className="max-w-[180px] truncate font-medium text-slate-800 dark:text-slate-100">
                    {user?.email}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">{t('staff.role')}</span>
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    {user?.role ? t(`roles.${user.role}`) : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">{t('staff.staffRecord')}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-300">
                    <IdCard className="h-3.5 w-3.5" /> {t('staff.linked')}
                  </span>
                </div>
              </div>
              <Link to="/account/password" className="mt-4 block">
                <Button variant="outline" className="w-full">
                  <KeyRound className="h-4 w-4" /> {t('common.changePassword')}
                </Button>
              </Link>
            </Card>

            <Card>
              <h2 className="flex items-center gap-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="h-4 w-4 text-navy-600 dark:text-gold-400" /> {t('staff.yourPrivacy')}
              </h2>
              <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                <li>• {t('staff.privacyTip1')}</li>
                <li>• {t('staff.privacyTip2')}</li>
                <li>• {t('staff.privacyTip3')}</li>
                <li>• {t('staff.privacyTip4')}</li>
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
