import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Printer, RefreshCw } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { InlineLoader } from '../../components/ui/EmptyState';
import VisitorBadge from '../../components/visits/VisitorBadge';
import api, { getErrorMessage } from '../../services/api';
import { useI18n } from '../../i18n/LanguageContext';

export default function PrintBadge() {
  const { t } = useI18n();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    api
      .get(`/visits/${id}/badge`)
      .then(({ data: response }) => setData(response.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div className="animate-fade-in">
      <div className="print-hidden">
        <PageHeader
          eyebrow={t('reception.dashboardEyebrow')}
          title={t('reception.printBadgeTitle')}
          description={t('reception.printBadgeDescription')}
          actions={
            <>
              <Link to="/active-visitors">
                <Button variant="outline">
                  <ArrowLeft className="h-4 w-4" /> {t('common.back')}
                </Button>
              </Link>
              <Button variant="ghost" onClick={load} title={t('common.refresh')} aria-label={t('common.refresh')}>
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button onClick={() => window.print()} disabled={!data}>
                <Printer className="h-4 w-4" /> {t('reception.printBadge')}
              </Button>
            </>
          }
        />
      </div>

      {loading ? (
        <Card>
          <InlineLoader label={t('reception.preparingBadge')} />
        </Card>
      ) : error ? (
        <Card>
          <div className="py-10 text-center">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {t('reception.couldNotPrepareBadge')}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{error}</p>
            <Button className="mt-4" variant="outline" onClick={load}>
              {t('common.retry')}
            </Button>
          </div>
        </Card>
      ) : data ? (
        <div className="print-area">
          <div className="mx-auto flex max-w-3xl flex-col items-center">
            <div className="print-hidden mb-5 flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 shadow-card dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-300">
                <BadgeCheck className="h-4 w-4" />{' '}
                {t('reception.badgeReady', { reference: data.visit.visitReference })}
              </span>
              <span>
                {data.visit.visitorId?.fullName} → {data.visit.staffId?.fullName}
              </span>
            </div>

            <VisitorBadge data={data} />

            <div className="print-hidden mt-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[11px] leading-relaxed text-slate-500 shadow-card dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <p className="font-semibold text-slate-700 dark:text-slate-200">{t('reception.printingTips')}</p>
              <p className="mt-1">
                {t('reception.printingTipsText', { path: `/verify/${data.visit.visitReference}` })}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
