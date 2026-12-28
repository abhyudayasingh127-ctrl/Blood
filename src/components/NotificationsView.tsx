import { AlertTriangle, Bell, CheckCheck, Droplets, Syringe, Trash2 } from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import { formatDateTime } from '../utils/format';

export function NotificationsView() {
  const {
    db,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    setActiveTab,
    unreadNotificationCount,
  } = useBloodBank();

  return (
    <div className="space-y-5 animate-kc-fade-in max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Notifications
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {unreadNotificationCount} unread local alerts for stock thresholds, requests, and donations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={markAllNotificationsRead}
            disabled={unreadNotificationCount === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </button>
          <button
            type="button"
            onClick={clearNotifications}
            disabled={db.notifications.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/30 dark:hover:text-red-400 disabled:opacity-45"
          >
            <Trash2 className="w-4 h-4" />
            Clear all
          </button>
        </div>
      </div>

      {db.notifications.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800">
          <Bell className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">All caught up</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Local alerts will appear here when blood stock runs low or emergency requests arrive.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {db.notifications.map((n) => {
            const Icon =
              n.category === 'donation'
                ? Syringe
                : n.category === 'low_stock'
                  ? Droplets
                  : AlertTriangle;
            const iconColor =
              n.category === 'donation'
                ? 'text-emerald-700 dark:text-emerald-400'
                : n.category === 'low_stock'
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-red-700 dark:text-red-400';

            return (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  markNotificationRead(n.id);
                  if (n.targetTab) setActiveTab(n.targetTab);
                }}
                className={`w-full text-left px-5 py-4 flex items-start gap-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                  n.read ? 'opacity-75' : 'bg-red-50/25 dark:bg-red-950/15'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3
                      className={`text-sm ${
                        n.read
                          ? 'font-medium text-slate-700 dark:text-slate-300'
                          : 'font-semibold text-slate-900 dark:text-white'
                      }`}
                    >
                      {n.title}
                    </h3>
                    <span className="text-[11px] text-slate-400 shrink-0 whitespace-nowrap">
                      {n.read ? 'Read' : 'Unread'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {n.message}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-1.5">
                    {formatDateTime(n.createdAt)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
