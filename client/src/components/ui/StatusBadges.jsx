import Badge from './Badge';
import { VISIT_STATUS, STAFF_RESPONSE, ROLE_BADGES } from '../../utils/constants';
import { useI18n } from '../../i18n/LanguageContext';

export function VisitStatusBadge({ status }) {
  const { t } = useI18n();
  const meta = VISIT_STATUS[status] || VISIT_STATUS.CHECKED_OUT;
  return (
    <Badge className={meta.className} dot dotClass={meta.dot}>
      {t('status.' + status) === 'status.' + status ? meta.label : t('status.' + status)}
    </Badge>
  );
}

export function StaffResponseBadge({ response }) {
  const { t } = useI18n();
  const meta = STAFF_RESPONSE[response];
  if (!meta) return null;
  return (
    <Badge className={meta.className}>
      {t('staffResponse.' + response) === 'staffResponse.' + response
        ? meta.label
        : t('staffResponse.' + response)}
    </Badge>
  );
}

export function RoleBadge({ role }) {
  const { t } = useI18n();
  return (
    <Badge className={ROLE_BADGES[role] || ROLE_BADGES.STAFF}>
      {t('roles.' + role) === 'roles.' + role ? role : t('roles.' + role)}
    </Badge>
  );
}

export function AuditActionBadge({ action, meta }) {
  const { t } = useI18n();
  const info = meta?.[action];
  const label =
    t('auditActions.' + action) === 'auditActions.' + action ? info?.label || action : t('auditActions.' + action);
  return (
    <Badge
      className={
        info
          ? `ring-1 ring-inset ${info.className}`
          : 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-400/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600/40'
      }
    >
      {label}
    </Badge>
  );
}
