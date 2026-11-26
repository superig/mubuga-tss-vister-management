import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { useI18n } from '../../i18n/LanguageContext';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel,
  children,
}) {
  const { t } = useI18n();
  const heading = title ?? t('common.confirmAction');
  const confirmText = confirmLabel ?? t('common.confirm');
  const cancelText = cancelLabel ?? t('common.cancel');

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onCancel}
      title={heading}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="flex gap-3.5">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            tone === 'danger'
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300'
              : 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300'
          }`}
        >
          <AlertTriangle className="h-5 w-5" />
        </span>
        <div className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {message && <p>{message}</p>}
          {children}
        </div>
      </div>
    </Modal>
  );
}
