import { Inbox } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useI18n } from '../../i18n/LanguageContext';

export function Table({ children, className }) {
  return (
    <div className={cn('w-full overflow-x-auto', className)}>
      <table className="min-w-full border-collapse">{children}</table>
    </div>
  );
}

export function Th({ children, className }) {
  return <th className={cn('table-th', className)}>{children}</th>;
}

export function Td({ children, className }) {
  return <td className={cn('table-td', className)}>{children}</td>;
}

export function TableEmpty({ colSpan = 8, icon: Icon = Inbox, title, message, action }) {
  const { t } = useI18n();

  return (
    <tr>
      <td colSpan={colSpan}>
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <Icon className="h-7 w-7" strokeWidth={1.6} />
          </span>
          <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
          {message && <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{message}</p>}
          {action && <div className="mt-5">{action}</div>}
        </div>
      </td>
    </tr>
  );
}
