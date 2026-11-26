import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';
import { useSettings } from '../context/SettingsContext';
import { useI18n } from '../i18n/LanguageContext';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { settings } = useSettings();
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-72 print:pl-0">
        <Topbar onMenu={() => setSidebarOpen(true)} />
        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 sm:px-6 lg:px-8 print:max-w-none print:p-0">
          <Outlet />
        </main>
        <footer className="px-6 pb-6 pt-2 text-center text-[11px] text-slate-400 dark:text-slate-500 print:hidden">
          {t('common.footer', { year: new Date().getFullYear(), school: settings.shortName || settings.schoolName })}
        </footer>
      </div>
    </div>
  );
}
