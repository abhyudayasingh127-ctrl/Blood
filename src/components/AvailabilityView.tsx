import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ArrowRight, XCircle } from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import { BLOOD_GROUPS, type BloodGroup } from '../types/bloodBank';
import { getStockStatus, getStockStatusClasses } from '../utils/format';

export function AvailabilityView() {
  const { db, setActiveTab } = useBloodBank();
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('B+');
  const [requiredUnits, setRequiredUnits] = useState('2');

  const stockItem = db.stock.find((s) => s.bloodGroup === bloodGroup);
  const available = stockItem?.unitsAvailable ?? 0;
  const required = Math.max(0, Number(requiredUnits) || 0);

  const status = getStockStatus(
    available,
    db.settings.lowStockThreshold,
    db.settings.criticalStockThreshold,
  );
  const statusStyles = getStockStatusClasses(status);

  let outcome: 'available' | 'insufficient' | 'zero' = 'available';
  if (available === 0) outcome = 'zero';
  else if (required > available) outcome = 'insufficient';

  return (
    <div className="space-y-6 animate-kc-fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Check Blood Availability
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Verify live offline stock before approving or creating a blood request.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        <div className="md:col-span-6 p-6 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 space-y-5">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Select Blood Group
            </label>
            <div className="grid grid-cols-4 gap-2">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setBloodGroup(bg)}
                  className={`py-2.5 rounded-xl font-mono text-sm font-semibold border transition-colors ${
                    bloodGroup === bg
                      ? 'bg-red-700 border-red-700 text-white shadow-sm'
                      : 'bg-slate-50 dark:bg-[#0D1117] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-red-300 dark:hover:border-red-800'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="avail-units"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Required Units
            </label>
            <input
              id="avail-units"
              type="number"
              min={1}
              max={50}
              value={requiredUnits}
              onChange={(e) => setRequiredUnits(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-base font-mono font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            />
          </div>
        </div>

        <div className="md:col-span-6 p-6 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Available Units ({bloodGroup})
              </span>
              <span className={`text-xs font-semibold ${statusStyles.text}`}>{status}</span>
            </div>

            <p className="mt-2 text-5xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {available}
            </p>

            <div
              className={`mt-5 p-4 rounded-xl border flex items-start gap-3 ${
                outcome === 'available'
                  ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
                  : outcome === 'insufficient'
                    ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200'
                    : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/60 text-red-900 dark:text-red-200'
              }`}
            >
              {outcome === 'available' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
              ) : outcome === 'insufficient' ? (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
              ) : (
                <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-700 dark:text-red-400" />
              )}
              <div>
                <p className="text-sm font-semibold">
                  {outcome === 'available'
                    ? 'Blood Available'
                    : outcome === 'insufficient'
                      ? 'Insufficient Stock'
                      : 'Blood Group Currently Unavailable'}
                </p>
                <p className="text-xs mt-1 opacity-90">
                  {outcome === 'available'
                    ? `${available} units in stock covers your requirement of ${required} unit(s).`
                    : outcome === 'insufficient'
                      ? `Short by ${required - available} unit(s). Coordinate additional donors before issuing.`
                      : `0 units of ${bloodGroup} are currently in storage.`}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 min-h-[42px] rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-red-700 dark:hover:bg-red-600 text-sm font-medium text-white transition-colors"
          >
            Go to Blood Requests
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick overview strip */}
      <div className="bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-900 dark:text-white">
          All Blood Groups Snapshot
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-slate-100 dark:divide-slate-800">
          {db.stock.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setBloodGroup(s.bloodGroup)}
              className={`p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                bloodGroup === s.bloodGroup ? 'bg-red-50/50 dark:bg-red-950/20' : ''
              }`}
            >
              <span className="font-mono text-sm font-bold text-red-700 dark:text-red-400">
                {s.bloodGroup}
              </span>
              <p className="font-mono text-lg font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {s.unitsAvailable} units
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
