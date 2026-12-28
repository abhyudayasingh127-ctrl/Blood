import { Suspense, lazy, useState } from 'react';
import {
  BarChart3,
  Bell,
  ClipboardList,
  Droplets,
  LayoutDashboard,
  LogOut,
  Moon,
  MoreHorizontal,
  SearchCheck,
  Settings,
  Smartphone,
  Sun,
  Syringe,
  Users,
} from 'lucide-react';
import { AvailabilityView } from './components/AvailabilityView';
import { BloodDropLogo } from './components/BloodDropLogo';
import { DashboardView } from './components/DashboardView';
import { DonationsView } from './components/DonationsView';
import { DonorsView } from './components/DonorsView';
import { LoginScreen } from './components/LoginScreen';
import { MoreHubView } from './components/MoreHubView';
import { NotificationsView } from './components/NotificationsView';
import { RequestsView } from './components/RequestsView';
import { SettingsView } from './components/SettingsView';
import { SplashScreen } from './components/SplashScreen';
import { StockView } from './components/StockView';

import { ToastContainer } from './components/ui/ToastContainer';
import { WhatsAppModal } from './components/ui/WhatsAppModal';
import { BloodBankProvider, useBloodBank } from './context/BloodBankContext';
import type { NavTab } from './types/bloodBank';

const ReportsView = lazy(() =>
  import('./components/ReportsView').then((m) => ({ default: m.ReportsView })),
);
const AndroidExportView = lazy(() =>
  import('./components/AndroidExportView').then((m) => ({ default: m.AndroidExportView })),
);

const PRIMARY_TABS: Array<{ id: NavTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'donors', label: 'Donors', icon: Users },
  { id: 'stock', label: 'Blood Stock', icon: Droplets },
  { id: 'requests', label: 'Requests', icon: ClipboardList },
  { id: 'more', label: 'More', icon: MoreHorizontal },
];

const SECONDARY_SIDEBAR_TABS: Array<{ id: NavTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'availability', label: 'Availability', icon: SearchCheck },
  { id: 'donations', label: 'Donations', icon: Syringe },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'android', label: 'Android Project', icon: Smartphone },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function BloodBankShell() {
  const {
    db,
    session,
    activeTab,
    setActiveTab,
    unreadNotificationCount,
    updateSettings,
    logout,
  } = useBloodBank();
  const [splashDone, setSplashDone] = useState(false);

  if (!splashDone) {
    return <SplashScreen onComplete={() => setSplashDone(true)} />;
  }

  if (!session) {
    return (
      <>
        <LoginScreen />
        <ToastContainer />
      </>
    );
  }

  const isDark =
    db.settings.theme === 'dark' ||
    (db.settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const toggleQuickTheme = () => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  const activeBottomTab: NavTab = PRIMARY_TABS.some((t) => t.id === activeTab)
    ? activeTab
    : 'more';

  const renderScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'donors':
        return <DonorsView />;
      case 'stock':
        return <StockView />;
      case 'requests':
        return <RequestsView />;
      case 'availability':
        return <AvailabilityView />;
      case 'donations':
        return <DonationsView />;
      case 'reports':
        return <ReportsView />;
      case 'notifications':
        return <NotificationsView />;
      case 'android':
        return <AndroidExportView />;
      case 'settings':
        return <SettingsView />;
      case 'more':
        return <MoreHubView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-dvh flex bg-[#F6F7F9] dark:bg-[#0B0E14] text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151C] sticky top-0 h-dvh no-print">
        <div className="px-5 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <BloodDropLogo size={32} />
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-white truncate">
              Kabir Chaura Blood Bank
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Management System
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5" aria-label="Main navigation">
          <div className="space-y-0.5">
            {PRIMARY_TABS.filter((t) => t.id !== 'more').map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-0.5">
            <p className="px-3 pb-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Operations & Tools
            </p>
            {SECONDARY_SIDEBAR_TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </span>
                  {id === 'notifications' && unreadNotificationCount > 0 && (
                    <span className="font-mono text-[11px] font-semibold text-red-700 dark:text-red-400">
                      {unreadNotificationCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/35 dark:hover:text-red-400 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Top Bar */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 bg-white/90 dark:bg-[#11151C]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 no-print">
          <div className="flex items-center gap-2.5 min-w-0 lg:hidden">
            <BloodDropLogo size={26} />
            <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white truncate">
              Kabir Chaura Blood Bank
            </span>
          </div>

          <div className="hidden lg:block text-xs text-slate-500 dark:text-slate-400 truncate">
            Student / demo project · Offline database · Not an official authorized service
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleQuickTheme}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('notifications')}
              className="relative min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-red-700 text-[10px] font-mono font-bold text-white flex items-center justify-center">
                  {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 min-h-[38px] rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {session.username}
            </button>
          </div>
        </header>

        {/* Scrollable Viewport */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          <Suspense
            fallback={
              <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
                Loading view…
              </div>
            }
          >
            {renderScreen()}
          </Suspense>
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation (5 Tabs) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 bg-white/95 dark:bg-[#11151C]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe no-print"
        aria-label="Bottom navigation"
      >
        {PRIMARY_TABS.map(({ id, label, icon: Icon }) => {
          const active = activeBottomTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`min-h-[58px] flex flex-col items-center justify-center gap-1 transition-colors ${
                active
                  ? 'text-red-700 dark:text-red-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] tracking-tight whitespace-nowrap">
                {id === 'stock' ? 'Stock' : label}
              </span>
            </button>
          );
        })}
      </nav>

      <WhatsAppModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <BloodBankProvider>
      <BloodBankShell />
    </BloodBankProvider>
  );
}
