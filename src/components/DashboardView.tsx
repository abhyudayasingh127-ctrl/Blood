import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Droplets,
  MessageCircle,
  Phone,
  Plus,
  SearchCheck,
  Syringe,
  UserPlus,
  Users,
} from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import {
  formatShortDate,
  getStockStatus,
  getStockStatusClasses,
  getUrgencyClass,
} from '../utils/format';
import { buildTelUrl } from '../utils/whatsapp';

export function DashboardView() {
  const { db, setActiveTab, openWhatsAppModal } = useBloodBank();
  const { lowStockThreshold, criticalStockThreshold } = db.settings;

  const totalDonors = db.donors.length;
  const totalUnits = db.stock.reduce((sum, s) => sum + s.unitsAvailable, 0);
  const pendingRequests = db.requests.filter((r) => r.status === 'Pending').length;
  const emergencyRequests = db.requests.filter(
    (r) => r.urgency === 'Emergency' && r.status !== 'Completed' && r.status !== 'Rejected',
  ).length;

  const urgentList = db.requests
    .filter((r) => r.status === 'Pending' || r.status === 'Approved')
    .sort((a, b) => {
      const rank = { Emergency: 0, Urgent: 1, Normal: 2 };
      return rank[a.urgency] - rank[b.urgency] || b.createdAt.localeCompare(a.createdAt);
    })
    .slice(0, 4);

  const recentTxns = db.transactions.slice(0, 5);
  const maxUnits = Math.max(25, ...db.stock.map((s) => s.unitsAvailable));

  return (
    <div className="space-y-6 animate-kc-fade-in">
      {/* Intro & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Live offline inventory summary for {db.settings.centerName} · Sample records marked DEMO DATA
          </p>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setActiveTab('donors')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-red-700 hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-700 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            Add Donor
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Blood Request
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('availability')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <SearchCheck className="w-4 h-4" />
            Check Stock
          </button>
        </div>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('donors')}
          className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Donors
            </span>
            <Users className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {totalDonors}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {db.donations.length} donations recorded
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('stock')}
          className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Available Blood Units
            </span>
            <Droplets className="w-4 h-4 text-red-700 dark:text-red-400" />
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {totalUnits}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across 8 blood groups
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Pending Requests
            </span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {pendingRequests}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Awaiting admin review
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141820] border border-red-200/80 dark:border-red-900/60 hover:border-red-300 dark:hover:border-red-800 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-red-700 dark:text-red-400">
              Emergency Requests
            </span>
            <AlertTriangle className="w-4 h-4 text-red-700 dark:text-red-400" />
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-red-700 dark:text-red-400">
            {emergencyRequests}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Priority action needed
          </p>
        </button>
      </div>

      {/* Blood Stock Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
              Blood Stock
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Low threshold: {lowStockThreshold} units · Critical: {criticalStockThreshold} units
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('stock')}
            className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-400 hover:underline whitespace-nowrap"
          >
            Manage Stock
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {db.stock.map((item) => {
            const status = getStockStatus(
              item.unitsAvailable,
              lowStockThreshold,
              criticalStockThreshold,
            );
            const styles = getStockStatusClasses(status);
            const pct = Math.min(100, Math.round((item.unitsAvailable / maxUnits) * 100));

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab('stock')}
                className={`text-left p-4 rounded-2xl bg-white dark:bg-[#141820] border ${styles.border} hover:shadow-sm transition-all`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {item.bloodGroup}
                  </span>
                  <span className={`text-[11px] font-semibold ${styles.text}`}>{status}</span>
                </div>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {item.unitsAvailable}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {item.unitsAvailable === 1 ? 'Unit' : 'Units'}
                  </span>
                </div>

                <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${styles.bar}`}
                    style={{ width: `${Math.max(item.unitsAvailable > 0 ? 8 : 0, pct)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Active Requests + Recent Stock Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Active Blood Requests
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('requests')}
              className="text-xs font-medium text-red-700 dark:text-red-400 hover:underline whitespace-nowrap"
            >
              View all
            </button>
          </div>

          {urgentList.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No pending or approved requests right now.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {urgentList.map((req) => (
                <div
                  key={req.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                      <span className="truncate">{req.patientName}</span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="font-mono text-red-700 dark:text-red-400 shrink-0">
                        {req.bloodGroup}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {req.unitsRequired} {req.unitsRequired === 1 ? 'unit' : 'units'} · {req.hospital}{' '}
                      · <span className={getUrgencyClass(req.urgency)}>{req.urgency}</span> ·{' '}
                      {req.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={buildTelUrl(req.attendantMobile)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      aria-label={`Call ${req.attendantName}`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        openWhatsAppModal({
                          phone: req.attendantMobile,
                          recipientName: req.attendantName,
                          defaultTemplate:
                            req.urgency === 'Emergency' ? 'emergency_request' : 'blood_request',
                          request: req,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#15803D] hover:bg-[#166534] text-xs font-medium text-white transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Stock History
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('donations')}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-400 hover:underline whitespace-nowrap"
            >
              <Syringe className="w-3.5 h-3.5" />
              Donations
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {recentTxns.map((txn) => {
              const isGain = txn.newUnits >= txn.previousUnits;
              return (
                <div key={txn.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {txn.type} · <span className="font-mono">{txn.bloodGroup}</span>
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {formatShortDate(txn.date)} · {txn.notes}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums shrink-0 ${
                      isGain
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {isGain ? `+${txn.units}` : `−${txn.units}`}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
