import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/LanguageContext';
import { homeForRole } from '../utils/constants';

export default function NotFound() {
  const { user } = useAuth();
  const { t } = useI18n();
  const home = user ? homeForRole(user.role) : '/login';

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-5 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card dark:border-slate-800 dark:bg-slate-900">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-950 text-gold-400">
          <Compass className="h-7 w-7" />
        </span>
        <p className="mt-5 font-display text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t('auth.notFound.code')}
        </p>
        <h1 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">{t('auth.notFound.title')}</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t('auth.notFound.text')}</p>
        <Link
          to={home}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 dark:bg-navy-700 dark:hover:bg-navy-600"
        >
          <ArrowLeft className="h-4 w-4" /> {user ? t('auth.notFound.home') : t('auth.signIn')}
        </Link>
      </div>
    </div>
  );
}
