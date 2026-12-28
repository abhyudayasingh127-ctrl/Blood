import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import { BLOOD_GROUPS, type BloodGroup, type Donation } from '../types/bloodBank';
import { formatDisplayDate, todayISO } from '../utils/format';
import { ConfirmDialog, Modal } from './ui/Modal';

export function DonationsView() {
  const { db, addDonation, updateDonation, deleteDonation } = useBloodBank();
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<'ALL' | BloodGroup>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Donation | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Donation | null>(null);

  const [donorId, setDonorId] = useState(db.donors[0]?.id ?? '');
  const [donorName, setDonorName] = useState(db.donors[0]?.name ?? '');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(db.donors[0]?.bloodGroup ?? 'B+');
  const [units, setUnits] = useState('1');
  const [donationDate, setDonationDate] = useState(todayISO());
  const [center, setCenter] = useState(db.settings.centerName);
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...db.donations]
      .sort((a, b) => b.donationDate.localeCompare(a.donationDate))
      .filter((d) => {
        if (groupFilter !== 'ALL' && d.bloodGroup !== groupFilter) return false;
        if (!q) return true;
        return (
          d.donorName.toLowerCase().includes(q) ||
          d.bloodGroup.toLowerCase().includes(q) ||
          d.center.toLowerCase().includes(q) ||
          d.id.toLowerCase().includes(q)
        );
      });
  }, [db.donations, groupFilter, search]);

  const openAdd = () => {
    const first = db.donors[0];
    setEditing(null);
    setDonorId(first?.id ?? '');
    setDonorName(first?.name ?? '');
    setBloodGroup(first?.bloodGroup ?? 'B+');
    setUnits('1');
    setDonationDate(todayISO());
    setCenter(db.settings.centerName);
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (d: Donation) => {
    setEditing(d);
    setDonorId(d.donorId);
    setDonorName(d.donorName);
    setBloodGroup(d.bloodGroup);
    setUnits(String(d.units));
    setDonationDate(d.donationDate);
    setCenter(d.center);
    setNotes(d.notes);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(1, Math.floor(Number(units) || 0));
    if (!donorName.trim()) return;
    if (editing) {
      updateDonation(editing.id, {
        donorId,
        donorName: donorName.trim(),
        bloodGroup,
        units: qty,
        donationDate,
        center: center.trim() || db.settings.centerName,
        notes: notes.trim(),
      });
    } else {
      addDonation({
        donorId,
        donorName: donorName.trim(),
        bloodGroup,
        units: qty,
        donationDate,
        center: center.trim() || db.settings.centerName,
        notes: notes.trim(),
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-kc-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Donation History
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Adding or editing a donation automatically updates blood stock and transaction logs.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-red-700 hover:bg-red-800 text-sm font-medium text-white whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Donation
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by donor name, center, or ID"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
          />
        </div>
        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value as 'ALL' | BloodGroup)}
          className="h-11 px-3.5 rounded-xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200"
        >
          <option value="ALL">All Groups</option>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-[#10141B]">
                <th className="py-3 px-5 font-medium">Donor Name</th>
                <th className="py-3 px-3 font-medium">Group</th>
                <th className="py-3 px-3 font-medium text-right">Units</th>
                <th className="py-3 px-3 font-medium">Donation Date</th>
                <th className="py-3 px-3 font-medium">Center</th>
                <th className="py-3 px-3 font-medium">Notes</th>
                <th className="py-3 px-5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {filtered.map((don) => (
                <tr key={don.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/25">
                  <td className="py-3 px-5 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                    {don.donorName}
                    {don.isDemoData && (
                      <span className="ml-2 text-[11px] font-normal text-slate-400">DEMO</span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono font-semibold text-red-700 dark:text-red-400">
                    {don.bloodGroup}
                  </td>
                  <td className="py-3 px-3 font-mono font-semibold tabular-nums text-right text-slate-900 dark:text-white">
                    {don.units}
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {formatDisplayDate(don.donationDate)}
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {don.center}
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-500 dark:text-slate-400 max-w-[220px] truncate">
                    {don.notes || '—'}
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(don)}
                      className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      aria-label={`Edit donation ${don.id}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(don)}
                      className="p-2 text-slate-500 hover:text-red-700 dark:hover:text-red-400"
                      aria-label={`Delete donation ${don.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Donation Record' : 'Add Donation Entry'}
        subtitle="Automatically adjusts blood stock"
        maxWidth="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="donation-form"
              className="px-5 py-2 min-h-[40px] rounded-lg bg-red-700 hover:bg-red-800 text-sm font-medium text-white"
            >
              {editing ? 'Save Changes' : 'Save Donation'}
            </button>
          </>
        }
      >
        <form id="donation-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Select Donor *
            </label>
            <select
              value={donorId}
              onChange={(e) => {
                const picked = db.donors.find((d) => d.id === e.target.value);
                setDonorId(e.target.value);
                if (picked) {
                  setDonorName(picked.name);
                  setBloodGroup(picked.bloodGroup);
                }
              }}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            >
              {db.donors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.bloodGroup})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Units *
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={units}
                onChange={(e) => setUnits(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm font-mono text-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Donation Date *
              </label>
              <input
                type="date"
                value={donationDate}
                onChange={(e) => setDonationDate(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Donation Center *
              </label>
              <input
                type="text"
                value={center}
                onChange={(e) => setCenter(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteDonation(deleteTarget.id);
        }}
        title="Delete donation entry?"
        description={`Deleting this entry will subtract ${deleteTarget?.units ?? 0} unit(s) from ${deleteTarget?.bloodGroup ?? ''} stock.`}
        confirmLabel="Delete Entry"
      />
    </div>
  );
}
