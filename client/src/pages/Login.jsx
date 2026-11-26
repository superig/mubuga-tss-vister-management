import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useI18n } from '../i18n/LanguageContext';
import { getErrorMessage } from '../services/api';
import { homeForRole } from '../utils/constants';

export default function Login() {
  const { user, login } = useAuth();
  const { settings } = useSettings();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate(homeForRole(user.role), { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const signedIn = await login(email.trim(), password);
      const destination = location.state?.from || homeForRole(signedIn.role);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-700 dark:bg-navy-900/60 dark:text-navy-200">
          <LockKeyhole className="h-3.5 w-3.5" /> {t('auth.secureAccess')}
        </span>
        <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t('auth.welcomeBack')}
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {t('auth.signInSubtitle', { school: settings.shortName || settings.schoolName })}
        </p>
      </div>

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
        <div>
          <Input
            label={t('auth.password')}
            type={showPassword ? 'text' : 'password'}
            icon={LockKeyhole}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={t('auth.password')}
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
          </button>
        </div>

        {error && (
          <p
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-between pt-0.5">
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-navy-700 hover:text-navy-900 dark:text-navy-300 dark:hover:text-navy-100"
          >
            {t('auth.forgotLink')}
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full" loading={loading}>
          {loading ? t('auth.signingIn') : t('auth.signIn')} <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500">
        {t('common.footer', { year: new Date().getFullYear(), school: settings.shortName || settings.schoolName })}
      </p>
    </AuthLayout>
  );
}
