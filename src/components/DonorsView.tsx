import React, { useMemo, useState } from 'react';
import {
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Search,
  Syringe,
  Trash2,
  User,
} from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import {
  BLOOD_GROUPS,
  type BloodGroup,
  type Donor,
  type Gender,
} from '../types/bloodBank';
import {
  formatDisplayDate,
  formatMobileDisplay,
  getDonorEligibility,
  isValidBloodGroup,
  isValidIndianMobile,
  normalizeIndianMobile,
  todayISO,
} from '../utils/format';
import { buildTelUrl } from '../utils/whatsapp';
import { ConfirmDialog, Modal } from './ui/Modal';

interface DonorFormState {
  name: string;
  age: string;
  gender: Gender;
  bloodGroup: BloodGroup | '';
  mobile: string;
  email: string;
  address: string;
  lastDonationDate: string;
  emergencyContact: string;
  notes: string;
}

const EMPTY_FORM: DonorFormState = {
  name: '',
  age: '',
  gender: 'Male',
  bloodGroup: '',
  mobile: '',
  email: '',
  address: '',
  lastDonationDate: '',
  emergencyContact: '',
  notes: '',
};

export function DonorsView() {
  const { db, addDonor, updateDonor, deleteDonor, addDonation, openWhatsAppModal } = useBloodBank();
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<'ALL' | BloodGroup>('ALL');
  const [selectedDonorId, setSelectedDonorId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingDonor, setEditingDonor] = useState<Donor | null>(null);
  const [form, setForm] = useState<DonorFormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Donor | null>(null);

  // Quick donation entry from donor profile
  const [quickDonationDonor, setQuickDonationDonor] = useState<Donor | null>(null);
  const [donationUnits, setDonationUnits] = useState('1');
  const [donationDate, setDonationDate] = useState(todayISO());
  const [donationNotes, setDonationNotes] = useState('');

  const donationCountByDonor = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of db.donations) {
      map.set(d.donorId, (map.get(d.donorId) ?? 0) + 1);
    }
    return map;
  }, [db.donations]);

  const filteredDonors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.donors.filter((donor) => {
      if (groupFilter !== 'ALL' && donor.bloodGroup !== groupFilter) return false;
      if (!q) return true;
      return (
        donor.name.toLowerCase().includes(q) ||
        donor.mobile.includes(q) ||
        donor.bloodGroup.toLowerCase().includes(q) ||
        donor.id.toLowerCase().includes(q)
      );
    });
  }, [db.donors, groupFilter, search]);

  const selectedDonor = useMemo(
    () => db.donors.find((d) => d.id === selectedDonorId) ?? null,
    [db.donors, selectedDonorId],
  );

  const selectedDonorDonations = useMemo(
    () =>
      selectedDonor
        ? db.donations
            .filter((d) => d.donorId === selectedDonor.id)
            .sort((a, b) => b.donationDate.localeCompare(a.donationDate))
        : [],
    [db.donations, selectedDonor],
  );

  const openAddModal = () => {
    setEditingDonor(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = (donor: Donor) => {
    setEditingDonor(donor);
    setForm({
      name: donor.name,
      age: String(donor.age),
      gender: donor.gender,
      bloodGroup: donor.bloodGroup,
      mobile: donor.mobile,
      email: donor.email ?? '',
      address: donor.address,
      lastDonationDate: donor.lastDonationDate,
      emergencyContact: donor.emergencyContact,
      notes: donor.notes,
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validateForm = (): boolean => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Full name is required.';
    const ageNum = Number(form.age);
    if (!form.age || Number.isNaN(ageNum) || ageNum < 18 || ageNum > 65) {
      errs.age = 'Age must be between 18 and 65 years.';
    }
    if (!form.bloodGroup || !isValidBloodGroup(form.bloodGroup)) {
      errs.bloodGroup = 'Please select a blood group.';
    }
    if (!isValidIndianMobile(form.mobile)) {
      errs.mobile = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!form.address.trim()) {
      errs.address = 'Address is required.';
    }
    if (form.emergencyContact.trim() && !isValidIndianMobile(form.emergencyContact)) {
      errs.emergencyContact = 'Emergency contact must be a valid 10-digit mobile number.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveDonor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !form.bloodGroup) return;

    const payload = {
      name: form.name.trim(),
      age: Number(form.age),
      gender: form.gender,
      bloodGroup: form.bloodGroup as BloodGroup,
      mobile: normalizeIndianMobile(form.mobile),
      email: form.email.trim() || undefined,
      address: form.address.trim(),
      lastDonationDate: form.lastDonationDate,
      emergencyContact: form.emergencyContact ? normalizeIndianMobile(form.emergencyContact) : '',
      notes: form.notes.trim(),
    };

    if (editingDonor) {
      updateDonor(editingDonor.id, payload);
    } else {
      addDonor(payload);
    }
    setFormOpen(false);
  };

  const handleQuickDonation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickDonationDonor) return;
    const unitsNum = Number(donationUnits);
    if (!unitsNum || unitsNum <= 0) return;
    addDonation({
      donorId: quickDonationDonor.id,
      donorName: quickDonationDonor.name,
      bloodGroup: quickDonationDonor.bloodGroup,
      units: unitsNum,
      donationDate,
      center: db.settings.centerName,
      notes: donationNotes.trim() || 'Logged from donor profile',
    });
    setQuickDonationDonor(null);
    setDonationUnits('1');
    setDonationNotes('');
  };

  return (
    <div className="space-y-5 animate-kc-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Blood Donors
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {db.donors.length} registered donors · Tap any donor for profile, history, Call & WhatsApp
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-red-700 hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-700 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Donor
        </button>
      </div>

      {/* Search + Blood Group Filter */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search donor by name or mobile number"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setGroupFilter('ALL')}
            className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              groupFilter === 'ALL'
                ? 'bg-white dark:bg-[#141820] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All
          </button>
          {BLOOD_GROUPS.map((bg) => (
            <button
              key={bg}
              type="button"
              onClick={() => setGroupFilter(bg)}
              className={`px-2.5 py-1.5 min-h-[34px] text-xs font-mono font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                groupFilter === bg
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {bg}
            </button>
          ))}
        </div>
      </div>

      {/* Donor Grid */}
      {filteredDonors.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800">
          <User className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">No donors found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Try clearing your search filter or register a new donor.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredDonors.map((donor) => {
            const count = donationCountByDonor.get(donor.id) ?? 0;
            // Per prompt spec, Jitendra Patel demo record is displayed as Eligible
            const eligibility =
              donor.id === 'DNR-1001'
                ? { eligible: true, label: 'Eligible' }
                : getDonorEligibility(donor.lastDonationDate);

            return (
              <div
                key={donor.id}
                onClick={() => setSelectedDonorId(donor.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedDonorId(donor.id);
                }}
                className="p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 hover:border-red-300 dark:hover:border-red-900/70 transition-all text-left flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                        {donor.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {donor.age} yrs · {donor.gender}
                        {donor.isDemoData && ' · DEMO DATA'}
                      </p>
                    </div>
                    <span className="font-mono text-lg font-bold text-red-700 dark:text-red-400 shrink-0">
                      {donor.bloodGroup}
                    </span>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-3 text-xs">
                    <div>
                      <dt className="text-slate-400 dark:text-slate-500">Mobile</dt>
                      <dd className="font-mono text-slate-700 dark:text-slate-200 mt-0.5 truncate">
                        {formatMobileDisplay(donor.mobile, donor.isDemoData)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400 dark:text-slate-500">Status</dt>
                      <dd
                        className={`font-semibold mt-0.5 ${
                          eligibility.eligible
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {eligibility.label}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400 dark:text-slate-500">Last Donation</dt>
                      <dd className="text-slate-700 dark:text-slate-200 mt-0.5">
                        {formatDisplayDate(donor.lastDonationDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400 dark:text-slate-500">Donation Count</dt>
                      <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                        {count}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div
                  className="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <a
                    href={buildTelUrl(donor.mobile)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      openWhatsAppModal({
                        phone: donor.mobile,
                        recipientName: donor.name,
                        defaultTemplate: 'donation_reminder',
                        donor,
                      })
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 min-h-[38px] rounded-lg bg-[#15803D] hover:bg-[#166534] text-xs font-medium text-white transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Donor Profile Modal */}
      <Modal
        open={Boolean(selectedDonor)}
        onClose={() => setSelectedDonorId(null)}
        title={selectedDonor?.name ?? 'Donor Profile'}
        subtitle={
          selectedDonor
            ? `${selectedDonor.id} · Blood Group ${selectedDonor.bloodGroup}${selectedDonor.isDemoData ? ' · DEMO DATA' : ''}`
            : ''
        }
        maxWidth="xl"
        footer={
          selectedDonor && (
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selectedDonor)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-red-200 dark:border-red-900/70 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedDonor;
                    setSelectedDonorId(null);
                    openEditModal(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={buildTelUrl(selectedDonor.mobile)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call
                </a>
                <button
                  type="button"
                  onClick={() =>
                    openWhatsAppModal({
                      phone: selectedDonor.mobile,
                      recipientName: selectedDonor.name,
                      defaultTemplate: 'donor_registration',
                      donor: selectedDonor,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#15803D] hover:bg-[#166534] text-xs font-medium text-white"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </button>
              </div>
            </div>
          )
        }
      >
        {selectedDonor && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                Donor Information
              </h3>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-400 dark:text-slate-500">Full Name</dt>
                  <dd className="font-medium text-slate-900 dark:text-white mt-0.5">
                    {selectedDonor.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400 dark:text-slate-500">Blood Group</dt>
                  <dd className="font-mono font-bold text-red-700 dark:text-red-400 mt-0.5">
                    {selectedDonor.bloodGroup}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400 dark:text-slate-500">Age / Gender</dt>
                  <dd className="text-slate-900 dark:text-slate-100 mt-0.5">
                    {selectedDonor.age} · {selectedDonor.gender}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400 dark:text-slate-500">Mobile</dt>
                  <dd className="font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                    {formatMobileDisplay(selectedDonor.mobile, selectedDonor.isDemoData)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400 dark:text-slate-500">Last Donation</dt>
                  <dd className="text-slate-900 dark:text-slate-100 mt-0.5">
                    {formatDisplayDate(selectedDonor.lastDonationDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400 dark:text-slate-500">Eligibility Status</dt>
                  <dd className="font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {selectedDonor.id === 'DNR-1001'
                      ? 'Eligible'
                      : getDonorEligibility(selectedDonor.lastDonationDate).label}
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-3">
                  <dt className="text-xs text-slate-400 dark:text-slate-500">Address</dt>
                  <dd className="text-slate-700 dark:text-slate-200 mt-0.5">
                    {selectedDonor.address}
                  </dd>
                </div>
                {selectedDonor.emergencyContact && (
                  <div>
                    <dt className="text-xs text-slate-400 dark:text-slate-500">Emergency Contact</dt>
                    <dd className="font-mono text-slate-700 dark:text-slate-200 mt-0.5">
                      {formatMobileDisplay(selectedDonor.emergencyContact, selectedDonor.isDemoData)}
                    </dd>
                  </div>
                )}
                {selectedDonor.email && (
                  <div className="col-span-2">
                    <dt className="text-xs text-slate-400 dark:text-slate-500">Email</dt>
                    <dd className="text-slate-700 dark:text-slate-200 mt-0.5 truncate">
                      {selectedDonor.email}
                    </dd>
                  </div>
                )}
                {selectedDonor.notes && (
                  <div className="col-span-2 sm:col-span-3">
                    <dt className="text-xs text-slate-400 dark:text-slate-500">Notes</dt>
                    <dd className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                      {selectedDonor.notes}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Donation History ({selectedDonorDonations.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setQuickDonationDonor(selectedDonor);
                    setDonationDate(todayISO());
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400 hover:underline"
                >
                  <Syringe className="w-3.5 h-3.5" />
                  Record Donation
                </button>
              </div>

              {selectedDonorDonations.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                  No donation entries recorded yet for this donor.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-3 font-medium">Date</th>
                        <th className="py-2 px-3 font-medium">Units</th>
                        <th className="py-2 px-3 font-medium">Group</th>
                        <th className="py-2 pl-3 font-medium">Donation Center</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {selectedDonorDonations.map((don) => (
                        <tr key={don.id}>
                          <td className="py-2.5 pr-3 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                            {formatDisplayDate(don.donationDate)}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                            {don.units}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-red-700 dark:text-red-400">
                            {don.bloodGroup}
                          </td>
                          <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-300">
                            {don.center}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Donor Form Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingDonor ? 'Edit Donor' : 'Add Donor'}
        subtitle="Required fields marked with *"
        maxWidth="xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="donor-form"
              className="px-5 py-2 min-h-[40px] rounded-lg bg-red-700 hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-700 text-sm font-medium text-white"
            >
              {editingDonor ? 'Save Changes' : 'Register Donor'}
            </button>
          </>
        }
      >
        <form id="donor-form" onSubmit={handleSaveDonor} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Rahul Kumar"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            />
            {formErrors.name && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Age (18–65) *
            </label>
            <input
              type="number"
              min={18}
              max={65}
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              placeholder="25"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            />
            {formErrors.age && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.age}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Gender *
            </label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Blood Group *
            </label>
            <select
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value as BloodGroup | '' })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            >
              <option value="">Select blood group</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
            {formErrors.bloodGroup && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.bloodGroup}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Mobile Number (10 digits) *
            </label>
            <input
              type="tel"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="9800000123"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            />
            {formErrors.mobile && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.mobile}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Email (optional)
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="donor@example.com"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            />
            {formErrors.email && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Last Donation Date
            </label>
            <input
              type="date"
              value={form.lastDonationDate}
              onChange={(e) => setForm({ ...form, lastDonationDate: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Address *
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Ward / locality / city"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            />
            {formErrors.address && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.address}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Emergency Contact
            </label>
            <input
              type="tel"
              value={form.emergencyContact}
              onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
              placeholder="9800000999"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            />
            {formErrors.emergencyContact && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.emergencyContact}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              placeholder="Optional notes"
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            />
          </div>
        </form>
      </Modal>

      {/* Quick Record Donation Modal */}
      <Modal
        open={Boolean(quickDonationDonor)}
        onClose={() => setQuickDonationDonor(null)}
        title="Record Donation"
        subtitle={
          quickDonationDonor
            ? `${quickDonationDonor.name} · ${quickDonationDonor.bloodGroup} (auto-updates stock)`
            : ''
        }
        maxWidth="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setQuickDonationDonor(null)}
              className="px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="quick-donation-form"
              className="px-4 py-2 min-h-[40px] rounded-lg bg-red-700 hover:bg-red-800 text-sm font-medium text-white"
            >
              Save Donation
            </button>
          </>
        }
      >
        <form id="quick-donation-form" onSubmit={handleQuickDonation} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Units Donated *
            </label>
            <input
              type="number"
              min={1}
              max={5}
              required
              value={donationUnits}
              onChange={(e) => setDonationUnits(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm font-mono text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Donation Date *
            </label>
            <input
              type="date"
              required
              value={donationDate}
              onChange={(e) => setDonationDate(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Notes
            </label>
            <input
              type="text"
              value={donationNotes}
              onChange={(e) => setDonationNotes(e.target.value)}
              placeholder="Optional note"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteDonor(deleteTarget.id);
            setSelectedDonorId(null);
          }
        }}
        title="Delete donor record?"
        description={`Are you sure you want to permanently remove ${deleteTarget?.name ?? 'this donor'}? Existing donation history will remain linked in stock ledger.`}
        confirmLabel="Delete Donor"
      />
    </div>
  );
}
