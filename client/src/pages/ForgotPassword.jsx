import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, Mail, Send, ShieldCheck } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useI18n } from '../i18n/LanguageContext';
import api, { getErrorMessage } from '../services/api';

export default function ForgotPassword() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setResult(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ArrowLeft className="h-4 w-4" /> {t('auth.backToSignIn')}
      </Link>

      <div className="mb-7 mt-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
          <KeyRound className="h-3.5 w-3.5" /> {t('auth.forgot.eyebrow')}
        </span>
        <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t('auth.forgot.title')}
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t('auth.forgot.subtitle')}</p>
      </div>

      {result ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/40">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">{t('auth.forgot.sentTitle')}</p>
              <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300">
                {t('auth.forgot.sentText', { email: email.trim() })}
              </p>
            </div>
          </div>

          {result.resetUrl && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5" /> {t('auth.forgot.devLink')}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t('auth.forgot.devNote', { minutes: result.expiresInMinutes })}
              </p>
              <Link
                to={`/reset-password?token=${result.resetToken}`}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 dark:bg-navy-700 dark:hover:bg-navy-600"
              >
                <KeyRound className="h-4 w-4" /> {t('auth.forgot.chooseNew')}
              </Link>
              <p className="mt-2.5 break-all font-mono text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">
                {result.resetUrl}
              </p>
            </div>
          )}

          <Button variant="outline" className="w-full" onClick={() => setResult(null)}>
            {t('auth.forgot.useAnother')}
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label={t('auth.email')}
            type="email"
            icon={Mail}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@mubugatss.rw"
            autoComplete="email"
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
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            {loading ? t('auth.forgot.sending') : t('auth.forgot.submit')} <Send className="h-4 w-4" />
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
