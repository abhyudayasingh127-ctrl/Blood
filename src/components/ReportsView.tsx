import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import {
  exportDonorsCsv,
  exportFullReportCsv,
  exportRequestsCsv,
  exportStockCsv,
} from '../utils/export';
import { formatDisplayDate, todayISO } from '../utils/format';
import { BloodDropLogo } from './BloodDropLogo';

type DateRangePreset = 'all' | 'today' | 'week' | 'month' | 'custom';

export function ReportsView() {
  const { db, showToast } = useBloodBank();
  const [range, setRange] = useState<DateRangePreset>('all');
  const [customFrom, setCustomFrom] = useState('2026-04-01');
  const [customTo, setCustomTo] = useState(todayISO());

  const dateBounds = useMemo<{ from: string; to: string }>(() => {
    const today = new Date();
    const toStr = todayISO();
    if (range === 'today') return { from: toStr, to: toStr };
    if (range === 'week') {
      const start = new Date(today);
      start.setDate(today.getDate() - 7);
      return { from: start.toISOString().slice(0, 10), to: toStr };
    }
    if (range === 'month') {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      return { from: start.toISOString().slice(0, 10), to: toStr };
    }
    if (range === 'custom') return { from: customFrom, to: customTo };
    return { from: '2000-01-01', to: '2099-12-31' };
  }, [customFrom, customTo, range]);

  const donationsInRange = useMemo(
    () =>
      db.donations.filter(
        (d) => d.donationDate >= dateBounds.from && d.donationDate <= dateBounds.to,
      ),
    [dateBounds.from, dateBounds.to, db.donations],
  );

  const requestsInRange = useMemo(
    () =>
      db.requests.filter(
        (r) => r.requestDate >= dateBounds.from && r.requestDate <= dateBounds.to,
      ),
    [dateBounds.from, dateBounds.to, db.requests],
  );

  const totalIssuedUnits = useMemo(
    () => db.stock.reduce((sum, s) => sum + s.totalIssued, 0),
    [db.stock],
  );

  const currentStockUnits = useMemo(
    () => db.stock.reduce((sum, s) => sum + s.unitsAvailable, 0),
    [db.stock],
  );

  const stockChartData = useMemo(
    () =>
      db.stock.map((s) => ({
        group: s.bloodGroup,
        Available: s.unitsAvailable,
        Issued: s.totalIssued,
        Donated: s.totalDonated,
      })),
    [db.stock],
  );

  const monthlyDonationsData = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of donationsInRange) {
      const monthKey = d.donationDate.slice(0, 7);
      map.set(monthKey, (map.get(monthKey) ?? 0) + d.units);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, units]) => {
        const dt = new Date(`${monthKey}-01T00:00:00`);
        return {
          month: dt.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
          Donations: units,
        };
      });
  }, [donationsInRange]);

  const requestStatusData = useMemo(() => {
    const counts = { Pending: 0, Approved: 0, Completed: 0, Rejected: 0 };
    for (const r of requestsInRange) {
      counts[r.status] += 1;
    }
    return [
      { status: 'Pending', count: counts.Pending, color: '#D97706' },
      { status: 'Approved', count: counts.Approved, color: '#15803D' },
      { status: 'Completed', count: counts.Completed, color: '#0284C7' },
      { status: 'Rejected', count: counts.Rejected, color: '#64748B' },
    ];
  }, [requestsInRange]);

  const handlePrintPdf = () => {
    showToast('Opening print dialog — choose "Save as PDF" to export PDF report.', 'info');
    window.setTimeout(() => window.print(), 180);
  };

  return (
    <div className="space-y-6 animate-kc-fade-in">
      {/* Print-only header */}
      <div className="hidden print:flex items-center justify-between border-b border-slate-300 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <BloodDropLogo size={36} />
          <div>
            <h1 className="text-xl font-bold text-slate-900">Kabir Chaura Blood Bank</h1>
            <p className="text-xs text-slate-600">
              Blood Bank Management System · Report Date: {formatDisplayDate(todayISO())}
            </p>
          </div>
        </div>
        <p className="text-[11px] text-slate-500">Student / Demo Project Data</p>
      </div>

      {/* Screen header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Reports & Export
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Blood inventory analytics, donation trends, request summaries, CSV and printable PDF exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportFullReportCsv(db);
              showToast('Full CSV report downloaded.', 'success');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-red-700 hover:bg-red-800 text-xs sm:text-sm font-medium text-white whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Export CSV Report
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-white dark:bg-[#141820] border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Date Range Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 no-print">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 overflow-x-auto no-scrollbar w-full sm:w-fit">
          {(
            [
              ['all', 'All Time'],
              ['today', 'Today'],
              ['week', 'This Week'],
              ['month', 'This Month'],
              ['custom', 'Custom Range'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setRange(id)}
              className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                range === id
                  ? 'bg-white dark:bg-[#141820] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {range === 'custom' && (
          <div className="flex items-center gap-2 text-xs">
            <input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141820] text-slate-900 dark:text-white"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141820] text-slate-900 dark:text-white"
            />
          </div>
        )}
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          { label: 'Total Donors', value: db.donors.length },
          {
            label: 'Total Donations',
            value: donationsInRange.reduce((sum, d) => sum + d.units, 0),
          },
          { label: 'Total Issued', value: totalIssuedUnits },
          { label: 'Current Stock', value: currentStockUnits },
          {
            label: 'Pending Requests',
            value: requestsInRange.filter((r) => r.status === 'Pending').length,
          },
          {
            label: 'Emergency Requests',
            value: requestsInRange.filter((r) => r.urgency === 'Emergency').length,
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="p-4 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{metric.label}</p>
            <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Blood Group Stock & Issued Units
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                <XAxis dataKey="group" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #cbd5e1',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Available" fill="#B91C1C" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Issued" fill="#475569" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Monthly Donations (Units)
          </h2>
          {monthlyDonationsData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              No donations in selected date range.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyDonationsData}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #cbd5e1',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="Donations" fill="#15803D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Request Breakdown + Individual CSV Downloads */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Requests by Status
          </h2>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={requestStatusData}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis
                  type="category"
                  dataKey="status"
                  width={80}
                  tick={{ fontSize: 12, fill: '#64748B' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #cbd5e1',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {requestStatusData.map((entry) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 no-print flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Individual Dataset Exports
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Download clean UTF-8 CSV files directly on your device without an internet connection.
            </p>
          </div>
          <div className="space-y-2">
            {[
              {
                label: 'Export Donors CSV',
                action: () => exportDonorsCsv(db),
              },
              {
                label: 'Export Blood Stock CSV',
                action: () => exportStockCsv(db),
              },
              {
                label: 'Export Blood Requests CSV',
                action: () => exportRequestsCsv(db),
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  item.action();
                  showToast(`${item.label} complete.`, 'success');
                }}
                className="w-full flex items-center justify-between px-4 py-2.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  {item.label}
                </span>
                <Download className="w-4 h-4 text-slate-400" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
