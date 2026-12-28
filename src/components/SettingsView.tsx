import { useState } from 'react';
import {
  Bell,
  Download,
  Info,
  LogOut,
  Monitor,
  Moon,
  RotateCcw,
  Shield,
  Sun,
  User,
} from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import type { ThemeMode } from '../types/bloodBank';
import { exportFullReportCsv } from '../utils/export';
import { ConfirmDialog } from './ui/Modal';

export function SettingsView() {
  const { db, session, updateSettings, resetDemoData, logout, showToast } = useBloodBank();
  const [lowThreshold, setLowThreshold] = useState(String(db.settings.lowStockThreshold));
  const [criticalThreshold, setCriticalThreshold] = useState(
    String(db.settings.criticalStockThreshold),
  );
  const [resetOpen, setResetOpen] = useState(false);

  const handleSaveThresholds = () => {
    const low = Math.max(1, Math.floor(Number(lowThreshold) || 8));
    const critical = Math.max(1, Math.min(low - 1, Math.floor(Number(criticalThreshold) || 3)));
    setLowThreshold(String(low));
    setCriticalThreshold(String(critical));
    updateSettings({
      lowStockThreshold: low,
      criticalStockThreshold: critical,
    });
  };

  const themes: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
    { id: 'light', label: 'Light Mode', icon: Sun },
    { id: 'dark', label: 'Dark Mode', icon: Moon },
    { id: 'system', label: 'System Default', icon: Monitor },
  ];

  return (
    <div className="space-y-6 animate-kc-fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings & About
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure appearance, stock alert thresholds, offline data export, and application details.
        </p>
      </div>

      {/* Profile */}
      <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 flex items-center justify-center text-red-700 dark:text-red-400 shrink-0">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {session?.displayName ?? db.settings.adminDisplayName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Username: <span className="font-mono">{session?.username ?? 'admin'}</span> ·{' '}
              {db.settings.adminRole} · {db.settings.centerName}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200 dark:hover:bg-red-950/35 dark:hover:text-red-400 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </section>

      {/* Appearance / Dark Mode */}
      <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Appearance</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Choose Light Mode, Dark Mode, or follow your device System Default.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {themes.map(({ id, label, icon: Icon }) => {
            const active = db.settings.theme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => updateSettings({ theme: id })}
                className={`flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-xl border text-sm font-medium transition-colors ${
                  active
                    ? 'bg-red-700 border-red-700 text-white shadow-sm'
                    : 'bg-slate-50 dark:bg-[#0D1117] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-red-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Notifications & Blood Stock Thresholds */}
      <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-slate-500 mt-0.5 shrink-0" />
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Local Notifications
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Generate alerts for low stock, critical stock, emergency requests, and donations.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={db.settings.notificationsEnabled}
            onClick={() =>
              updateSettings({ notificationsEnabled: !db.settings.notificationsEnabled })
            }
            className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
              db.settings.notificationsEnabled ? 'bg-red-700' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                db.settings.notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Blood Stock Thresholds
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Low Stock Threshold (units)
              </label>
              <input
                type="number"
                min={2}
                max={50}
                value={lowThreshold}
                onChange={(e) => setLowThreshold(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Critical Threshold (units)
              </label>
              <input
                type="number"
                min={1}
                max={49}
                value={criticalThreshold}
                onChange={(e) => setCriticalThreshold(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm font-mono text-slate-900 dark:text-white"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveThresholds}
              className="h-10 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-sm font-medium transition-colors"
            >
              Save Thresholds
            </button>
          </div>
        </div>
      </section>

      {/* Data Management */}
      <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Export & Demo Data</h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              exportFullReportCsv(db);
              showToast('Full report CSV downloaded.', 'success');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-red-700 hover:bg-red-800 text-sm font-medium text-white"
          >
            <Download className="w-4 h-4" />
            Export All Data (CSV)
          </button>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo Database
          </button>
        </div>
      </section>

      {/* About & Privacy */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold">
            <Info className="w-4 h-4 text-red-700 dark:text-red-400" />
            About
          </div>
          <div className="text-sm space-y-1 text-slate-700 dark:text-slate-300">
            <p className="font-semibold">Kabir Chaura Blood Bank</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Blood Bank Management System · Version 1.0.0
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
              Purpose: Student/demo blood-bank management application.
            </p>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
            “This application is a student/demo project and is not an official blood-bank service
            unless authorized by the concerned organization.”
          </p>
        </section>

        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold">
            <Shield className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            Privacy & Safety
          </div>
          <ul className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 space-y-1.5 list-disc pl-4">
            <li>All database operations run offline in local storage with zero external sync.</li>
            <li>Sample records (including Jitendra Patel) use clearly labeled demo phone numbers.</li>
            <li>WhatsApp opens the official deep-link for user review — never silent messages.</li>
            <li>Call buttons open the device dialer without automatically placing calls.</li>
            <li>Replace demo admin credentials before any real deployment.</li>
          </ul>
        </section>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
        title="Reset demo database?"
        description="This restores all donors, donations, blood stock, requests, and transaction logs back to the initial DEMO DATA sample records."
        confirmLabel="Reset Data"
      />
    </div>
  );
}
