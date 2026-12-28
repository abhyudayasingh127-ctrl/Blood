import {
  BarChart3,
  Bell,
  ChevronRight,
  LogOut,
  SearchCheck,
  Settings,
  Smartphone,
  Syringe,
} from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import type { NavTab } from '../types/bloodBank';

export function MoreHubView() {
  const { setActiveTab, unreadNotificationCount, logout, db } = useBloodBank();

  const items: Array<{
    tab: NavTab;
    title: string;
    desc: string;
    icon: typeof Settings;
    accent?: string;
    meta?: string;
  }> = [
    {
      tab: 'availability',
      title: 'Check Blood Availability',
      desc: 'Quickly verify required units against live stock before approving requests.',
      icon: SearchCheck,
    },
    {
      tab: 'donations',
      title: 'Donation History',
      desc: 'View, add, edit, or remove donations with automatic stock updates.',
      icon: Syringe,
      meta: `${db.donations.length} entries`,
    },
    {
      tab: 'reports',
      title: 'Reports & Export',
      desc: 'Stock charts, date-range summaries, CSV exports, and printable PDF reports.',
      icon: BarChart3,
    },
    {
      tab: 'notifications',
      title: 'Notifications',
      desc: 'Low stock alerts, critical warnings, emergency requests, and donation logs.',
      icon: Bell,
      meta: unreadNotificationCount > 0 ? `${unreadNotificationCount} unread` : 'All read',
      accent: unreadNotificationCount > 0 ? 'text-red-700 dark:text-red-400' : undefined,
    },
    {
      tab: 'android',
      title: 'Android Studio Kotlin Project',
      desc: 'Download the complete Kotlin + Jetpack Compose + Room + Material 3 ZIP & APK guide.',
      icon: Smartphone,
      meta: 'ZIP + README',
      accent: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      tab: 'settings',
      title: 'Settings, About & Privacy',
      desc: 'Dark mode, alert thresholds, demo database reset, disclaimer, and security info.',
      icon: Settings,
    },
  ];

  return (
    <div className="space-y-5 animate-kc-fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          More
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Additional tools, reports, Android Studio project export, and preferences.
        </p>
      </div>

      <div className="bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        {items.map(({ tab, title, desc, icon: Icon, meta, accent }) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className="w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {title}
                </h2>
                {meta && (
                  <span
                    className={`text-[11px] font-medium shrink-0 ${
                      accent ?? 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {meta}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                {desc}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={logout}
        className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
      >
        <LogOut className="w-4 h-4" />
        Logout from Admin Session
      </button>
    </div>
  );
}
