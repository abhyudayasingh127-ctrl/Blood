import React, { useState } from 'react';
import { Minus, Plus, RefreshCw, Syringe } from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import { BLOOD_GROUPS, type BloodGroup, type BloodStock } from '../types/bloodBank';
import { formatDateTime, getStockStatus, getStockStatusClasses } from '../utils/format';
import { Modal } from './ui/Modal';

export function StockView() {
  const { db, adjustStock, issueBlood } = useBloodBank();
  const { lowStockThreshold, criticalStockThreshold } = db.settings;

  const [adjustModal, setAdjustModal] = useState<{
    stock: BloodStock;
    mode: 'add' | 'remove' | 'set';
  } | null>(null);
  const [unitsInput, setUnitsInput] = useState('1');
  const [notesInput, setNotesInput] = useState('');
  const [adjustError, setAdjustError] = useState('');

  // Issue blood modal
  const [issueOpen, setIssueOpen] = useState(false);
  const [issueGroup, setIssueGroup] = useState<BloodGroup>('B+');
  const [issueUnits, setIssueUnits] = useState('1');
  const [issuePatient, setIssuePatient] = useState('');
  const [issueHospital, setIssueHospital] = useState('');
  const [issueRequestId, setIssueRequestId] = useState('');
  const [issueNotes, setIssueNotes] = useState('');
  const [issueError, setIssueError] = useState('');
  const [issueConfirmStep, setIssueConfirmStep] = useState(false);

  const [txnFilter, setTxnFilter] = useState<'ALL' | BloodGroup>('ALL');

  const openAdjust = (stock: BloodStock, mode: 'add' | 'remove' | 'set') => {
    setAdjustModal({ stock, mode });
    setUnitsInput(mode === 'set' ? String(stock.unitsAvailable) : '1');
    setNotesInput('');
    setAdjustError('');
  };

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustModal) return;
    const val = Number(unitsInput);
    if (!Number.isFinite(val) || val < 0 || (adjustModal.mode !== 'set' && val <= 0)) {
      setAdjustError('Please enter a valid number of units.');
      return;
    }
    const res = adjustStock({
      bloodGroup: adjustModal.stock.bloodGroup,
      mode: adjustModal.mode,
      units: Math.floor(val),
      notes: notesInput,
    });
    if (!res.ok) {
      setAdjustError(res.message);
      return;
    }
    setAdjustModal(null);
  };

  const selectedIssueStock = db.stock.find((s) => s.bloodGroup === issueGroup);

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIssueError('');
    const qty = Number(issueUnits);
    if (!issuePatient.trim() || !issueHospital.trim()) {
      setIssueError('Patient name and hospital name are required.');
      return;
    }
    if (!qty || qty <= 0) {
      setIssueError('Units must be greater than zero.');
      return;
    }
    if (!selectedIssueStock || selectedIssueStock.unitsAvailable < qty) {
      setIssueError('Insufficient blood stock.');
      return;
    }
    if (!issueConfirmStep) {
      setIssueConfirmStep(true);
      return;
    }
    const res = issueBlood({
      bloodGroup: issueGroup,
      units: Math.floor(qty),
      patientName: issuePatient.trim(),
      hospital: issueHospital.trim(),
      requestId: issueRequestId.trim() || undefined,
      notes: issueNotes,
    });
    if (!res.ok) {
      setIssueError(res.message);
      setIssueConfirmStep(false);
      return;
    }
    setIssueOpen(false);
    setIssueConfirmStep(false);
    setIssuePatient('');
    setIssueHospital('');
    setIssueRequestId('');
    setIssueNotes('');
    setIssueUnits('1');
  };

  const filteredTxns = db.transactions.filter(
    (t) => txnFilter === 'ALL' || t.bloodGroup === txnFilter,
  );

  return (
    <div className="space-y-6 animate-kc-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Blood Stock
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Add, remove, update, or issue blood units. Every modification is logged automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIssueOpen(true);
            setIssueError('');
            setIssueConfirmStep(false);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-red-700 hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-700 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Syringe className="w-4 h-4" />
          Issue Blood
        </button>
      </div>

      {/* 8 Blood Stock Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {db.stock.map((item) => {
          const status = getStockStatus(
            item.unitsAvailable,
            lowStockThreshold,
            criticalStockThreshold,
          );
          const styles = getStockStatusClasses(status);

          return (
            <div
              key={item.id}
              className={`p-5 rounded-2xl bg-white dark:bg-[#141820] border ${styles.border} flex flex-col justify-between gap-4`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {item.bloodGroup}
                  </span>
                  <span className={`text-xs font-semibold ${styles.text}`}>
                    {status === 'Out of Stock' ? 'OUT OF STOCK' : status === 'Low Stock' ? 'LOW STOCK' : status}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {item.unitsAvailable}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    current {item.unitsAvailable === 1 ? 'unit' : 'units'}
                  </span>
                </div>

                <dl className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="text-slate-400 dark:text-slate-500">Total Donated</dt>
                    <dd className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums mt-0.5">
                      {item.totalDonated}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 dark:text-slate-500">Total Issued</dt>
                    <dd className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums mt-0.5">
                      {item.totalIssued}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-400 dark:text-slate-500">Last Updated</dt>
                    <dd className="text-slate-600 dark:text-slate-300 mt-0.5">
                      {formatDateTime(item.lastUpdated)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openAdjust(item, 'add')}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-2 min-h-[38px] rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-medium transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => openAdjust(item, 'remove')}
                  disabled={item.unitsAvailable === 0}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-2 min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                  Remove
                </button>
                <button
                  type="button"
                  onClick={() => openAdjust(item, 'set')}
                  className="px-2.5 py-2 min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  title="Update exact stock"
                  aria-label={`Update ${item.bloodGroup} stock`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stock Transaction History */}
      <section className="bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Stock Transaction History
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Audit ledger of every donation, manual update, and blood issue
            </p>
          </div>
          <select
            value={txnFilter}
            onChange={(e) => setTxnFilter(e.target.value as 'ALL' | BloodGroup)}
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">All Blood Groups</option>
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>

        {filteredTxns.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No transactions recorded for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-[#10141B]">
                  <th className="py-3 px-5 font-medium">Date</th>
                  <th className="py-3 px-3 font-medium">Group</th>
                  <th className="py-3 px-3 font-medium">Type</th>
                  <th className="py-3 px-3 font-medium text-right">Change</th>
                  <th className="py-3 px-3 font-medium text-right">Balance</th>
                  <th className="py-3 px-5 font-medium">Reference / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {filteredTxns.map((txn) => {
                  const isGain = txn.newUnits >= txn.previousUnits;
                  return (
                    <tr key={txn.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/25">
                      <td className="py-3 px-5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDateTime(txn.date)}
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold text-red-700 dark:text-red-400">
                        {txn.bloodGroup}
                      </td>
                      <td className="py-3 px-3 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {txn.type}
                      </td>
                      <td
                        className={`py-3 px-3 font-mono font-semibold tabular-nums text-right ${
                          isGain
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {isGain ? `+${txn.units}` : `−${txn.units}`}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-right text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {txn.previousUnits} → {txn.newUnits}
                      </td>
                      <td className="py-3 px-5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono text-slate-600 dark:text-slate-300">
                          {txn.referenceId}
                        </span>{' '}
                        · {txn.notes}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Adjust Stock Modal */}
      <Modal
        open={Boolean(adjustModal)}
        onClose={() => setAdjustModal(null)}
        title={
          adjustModal
            ? `${adjustModal.mode === 'add' ? 'Add Units to' : adjustModal.mode === 'remove' ? 'Remove Units from' : 'Update Stock for'} ${adjustModal.stock.bloodGroup}`
            : ''
        }
        subtitle={
          adjustModal ? `Current available stock: ${adjustModal.stock.unitsAvailable} units` : ''
        }
        maxWidth="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAdjustModal(null)}
              className="px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="adjust-stock-form"
              className="px-4 py-2 min-h-[40px] rounded-lg bg-red-700 hover:bg-red-800 text-sm font-medium text-white"
            >
              Confirm Update
            </button>
          </>
        }
      >
        <form id="adjust-stock-form" onSubmit={handleAdjustSubmit} className="space-y-4">
          {adjustError && (
            <p className="text-xs px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300">
              {adjustError}
            </p>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {adjustModal?.mode === 'set' ? 'New Total Units' : 'Number of Units'} *
            </label>
            <input
              type="number"
              min={adjustModal?.mode === 'set' ? 0 : 1}
              value={unitsInput}
              onChange={(e) => setUnitsInput(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm font-mono text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Reason / Notes
            </label>
            <input
              type="text"
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              placeholder="e.g., Camp collection or audit correction"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            />
          </div>
        </form>
      </Modal>

      {/* Issue Blood Modal (with confirmation step) */}
      <Modal
        open={issueOpen}
        onClose={() => {
          setIssueOpen(false);
          setIssueConfirmStep(false);
        }}
        title="Issue Blood to Patient"
        subtitle="Verifies available stock before decreasing inventory"
        maxWidth="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                if (issueConfirmStep) {
                  setIssueConfirmStep(false);
                } else {
                  setIssueOpen(false);
                }
              }}
              className="px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {issueConfirmStep ? 'Back' : 'Cancel'}
            </button>
            <button
              type="submit"
              form="issue-blood-form"
              className="px-4 py-2 min-h-[40px] rounded-lg bg-red-700 hover:bg-red-800 text-sm font-medium text-white"
            >
              {issueConfirmStep ? 'Confirm & Issue Blood' : 'Review Issue'}
            </button>
          </>
        }
      >
        <form id="issue-blood-form" onSubmit={handleIssueSubmit} className="space-y-4">
          {issueError && (
            <p className="text-xs px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300">
              {issueError}
            </p>
          )}

          {issueConfirmStep ? (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/60 space-y-2 text-sm text-amber-900 dark:text-amber-200">
              <p className="font-semibold">Confirm Blood Issue</p>
              <p>
                Issuing <span className="font-mono font-bold">{issueUnits}</span>{' '}
                {Number(issueUnits) === 1 ? 'unit' : 'units'} of{' '}
                <span className="font-mono font-bold">{issueGroup}</span> to{' '}
                <span className="font-semibold">{issuePatient}</span> at {issueHospital}.
              </p>
              <p className="text-xs opacity-90">
                Remaining stock after issue:{' '}
                <span className="font-mono font-semibold">
                  {(selectedIssueStock?.unitsAvailable ?? 0) - Number(issueUnits)} units
                </span>
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Blood Group *
                </label>
                <select
                  value={issueGroup}
                  onChange={(e) => setIssueGroup(e.target.value as BloodGroup)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Available: <span className="font-mono font-semibold">{selectedIssueStock?.unitsAvailable ?? 0}</span> units
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Units to Issue *
                </label>
                <input
                  type="number"
                  min={1}
                  value={issueUnits}
                  onChange={(e) => setIssueUnits(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm font-mono text-slate-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Patient Name *
                </label>
                <input
                  type="text"
                  value={issuePatient}
                  onChange={(e) => setIssuePatient(e.target.value)}
                  placeholder="Patient full name"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Hospital *
                </label>
                <input
                  type="text"
                  value={issueHospital}
                  onChange={(e) => setIssueHospital(e.target.value)}
                  placeholder="Hospital name"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Request ID (optional)
                </label>
                <input
                  type="text"
                  value={issueRequestId}
                  onChange={(e) => setIssueRequestId(e.target.value)}
                  placeholder="e.g., REQ-3003"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm font-mono text-slate-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Notes
                </label>
                <input
                  type="text"
                  value={issueNotes}
                  onChange={(e) => setIssueNotes(e.target.value)}
                  placeholder="Cross-match reference or notes"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}
