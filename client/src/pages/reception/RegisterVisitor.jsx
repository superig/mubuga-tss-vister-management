import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, LogIn, UserPlus, Users } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import VisitorForm from '../../components/visitors/VisitorForm';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';

export default function RegisterVisitor() {
  const { t } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(null);

  useEffect(() => {
    api
      .get('/public/settings')
      .then(({ data }) => setSettings(data.data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      const { data } = await api.post('/visitors', payload);
      setCreated(data.data);
      toast.success(
        t('reception.visitorRegistered'),
        t('reception.visitorRegisteredToast', { name: data.data.fullName })
      );
    } catch (error) {
      toast.error(t('reception.registrationFailed'), getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (created) {
    return (
      <div className="animate-fade-in">
        <PageHeader
          eyebrow={t('reception.dashboardEyebrow')}
          title={t('reception.visitorRegisteredTitle')}
          description={t('reception.visitorRegisteredDescription')}
        />
        <Card className="mx-auto max-w-2xl">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
              {t('reception.registrationComplete')}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t('reception.registrationSavedOn', {
                name: created.fullName,
                date: formatDateTime(created.createdAt),
              })}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/60">
            <Avatar name={created.fullName} src={created.photo} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-bold text-slate-900 dark:text-white">{created.fullName}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {created.organization || t('reception.individualVisitor')}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {created.phone}
                {created.email ? ` · ${created.email}` : ''}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Button className="flex-1" onClick={() => navigate(`/check-in?visitorId=${created._id}`)}>
              <LogIn className="h-4 w-4" /> {t('reception.checkInNow')}
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => setCreated(null)}>
              <UserPlus className="h-4 w-4" /> {t('reception.registerAnother')}
            </Button>
            <Link to="/visitors" className="flex-1">
              <Button variant="ghost" className="w-full">
                <Users className="h-4 w-4" /> {t('reception.visitorDirectory')}
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('reception.dashboardEyebrow')}
        title={t('reception.registerTitle')}
        description={t('reception.registerDescription')}
        actions={
          <Link to="/visitors">
            <Button variant="outline">
              <Users className="h-4 w-4" /> {t('reception.visitorDirectory')}
            </Button>
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card>
          <VisitorForm
            onSubmit={handleSubmit}
            submitting={saving}
            allowPhotos={settings ? settings.allowVisitorPhotos : true}
            submitLabel={t('reception.registerTitle')}
          />
        </Card>

        <div className="space-y-4">
          <Card>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {t('reception.privacyAtTheDesk')}
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              <li>• {t('reception.privacyTip1')}</li>
              <li>• {t('reception.privacyTip2')}</li>
              <li>• {t('reception.privacyTip3')}</li>
              <li>• {t('reception.privacyTip4')}</li>
            </ul>
          </Card>
          <Card>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {t('reception.whatHappensNext')}
            </h2>
            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              <li>
                <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-navy-900 text-[10px] font-bold text-white dark:bg-gold-500 dark:text-navy-950">
                  1
                </span>
                {t('reception.nextStep1')}
              </li>
              <li>
                <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-navy-900 text-[10px] font-bold text-white dark:bg-gold-500 dark:text-navy-950">
                  2
                </span>
                {t('reception.nextStep2')}
              </li>
              <li>
                <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-navy-900 text-[10px] font-bold text-white dark:bg-gold-500 dark:text-navy-950">
                  3
                </span>
                {t('reception.nextStep3')}
              </li>
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}
