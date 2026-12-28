import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Syringe,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import {
  BLOOD_GROUPS,
  type BloodGroup,
  type BloodRequest,
  type RequestUrgency,
} from '../types/bloodBank';
import {
  formatDisplayDate,
  formatMobileDisplay,
  getRequestStatusClass,
  getUrgencyClass,
  isValidIndianMobile,
  normalizeIndianMobile,
  todayISO,
} from '../utils/format';
import { buildTelUrl } from '../utils/whatsapp';
import { ConfirmDialog, Modal } from './ui/Modal';

type RequestFilter = 'All' | 'Pending' | 'Approved' | 'Emergency' | 'Completed';
type SortOption = 'newest' | 'oldest' | 'emergency' | 'bloodGroup';

export function RequestsView() {
  const {
    db,
    addRequest,
    updateRequestStatus,
    deleteRequest,
    issueBlood,
    openWhatsAppModal,
  } = useBloodBank();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<RequestFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('emergency');
  const [formOpen, setFormOpen] = useState(false);
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BloodRequest | null>(null);
  const [confirmIssueReq, setConfirmIssueReq] = useState<BloodRequest | null>(null);

  // Create request form state
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('B+');
  const [unitsRequired, setUnitsRequired] = useState('1');
  const [hospital, setHospital] = useState('');
  const [attendantName, setAttendantName] = useState('');
  const [attendantMobile, setAttendantMobile] = useState('');
  const [urgency, setUrgency] = useState<RequestUrgency>('Normal');
  const [requiredDate, setRequiredDate] = useState(todayISO());
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const stockForSelected = db.stock.find((s) => s.bloodGroup === bloodGroup)?.unitsAvailable ?? 0;
  const reqUnitsNum = Number(unitsRequired) || 0;
  const showInsufficientWarning = reqUnitsNum > 0 && reqUnitsNum > stockForSelected;

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = db.requests.filter((r) => {
      if (filter === 'Emergency') {
        if (r.urgency !== 'Emergency') return false;
      } else if (filter !== 'All' && r.status !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        r.patientName.toLowerCase().includes(q) ||
        r.bloodGroup.toLowerCase().includes(q) ||
        r.hospital.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.attendantName.toLowerCase().includes(q)
      );
    });

    const urgencyRank: Record<RequestUrgency, number> = {
      Emergency: 0,
      Urgent: 1,
      Normal: 2,
    };

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') return a.createdAt.localeCompare(b.createdAt);
      if (sortBy === 'bloodGroup') return a.bloodGroup.localeCompare(b.bloodGroup);
      if (sortBy === 'emergency') {
        return urgencyRank[a.urgency] - urgencyRank[b.urgency] || b.createdAt.localeCompare(a.createdAt);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [db.requests, filter, search, sortBy]);

  const selectedReq = useMemo(
    () => db.requests.find((r) => r.id === selectedReqId) ?? null,
    [db.requests, selectedReqId],
  );

  const selectedReqStock = selectedReq
    ? db.stock.find((s) => s.bloodGroup === selectedReq.bloodGroup)?.unitsAvailable ?? 0
    : 0;

  const resetForm = () => {
    setPatientName('');
    setPatientAge('');
    setBloodGroup('B+');
    setUnitsRequired('1');
    setHospital('');
    setAttendantName('');
    setAttendantMobile('');
    setUrgency('Normal');
    setRequiredDate(todayISO());
    setNotes('');
    setFormErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!patientName.trim()) errs.patientName = 'Patient name is required.';
    const ageNum = Number(patientAge);
    if (!patientAge || Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      errs.patientAge = 'Enter a valid patient age (0–120).';
    }
    if (!reqUnitsNum || reqUnitsNum <= 0) errs.unitsRequired = 'Units must be greater than zero.';
    if (!hospital.trim()) errs.hospital = 'Hospital name is required.';
    if (!attendantName.trim()) errs.attendantName = 'Attendant name is required.';
    if (!isValidIndianMobile(attendantMobile)) {
      errs.attendantMobile = 'Enter a valid 10-digit mobile number.';
    }
    if (!requiredDate) errs.requiredDate = 'Required date is needed.';

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    addRequest({
      patientName: patientName.trim(),
      patientAge: ageNum,
      bloodGroup,
      unitsRequired: Math.floor(reqUnitsNum),
      hospital: hospital.trim(),
      attendantName: attendantName.trim(),
      attendantMobile: normalizeIndianMobile(attendantMobile),
      urgency,
      requiredDate,
      notes: notes.trim(),
    });
    setFormOpen(false);
    resetForm();
  };

  const filters: RequestFilter[] = ['All', 'Pending', 'Approved', 'Emergency', 'Completed'];

  return (
    <div className="space-y-5 animate-kc-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Blood Requests
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review patient requests, verify stock, approve/reject, issue units, or contact attendants.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-red-700 hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-700 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Blood Request
        </button>
      </div>

      {/* Search + Sort + Filter */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient, blood group, hospital, or request ID"
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-11 px-3.5 rounded-xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200"
            aria-label="Sort requests"
          >
            <option value="emergency">Sort: Emergency first</option>
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="bloodGroup">Sort: Blood group</option>
          </select>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 overflow-x-auto no-scrollbar w-full sm:w-fit">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 min-h-[34px] text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                filter === f
                  ? 'bg-white dark:bg-[#141820] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Request Cards */}
      {filteredRequests.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800">
          <ClipboardList className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">No requests match</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Adjust your filter or create a new blood request.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredRequests.map((req) => (
            <div
              key={req.id}
              onClick={() => setSelectedReqId(req.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setSelectedReqId(req.id);
              }}
              className={`p-5 rounded-2xl bg-white dark:bg-[#141820] border transition-all text-left flex flex-col justify-between gap-4 ${
                req.urgency === 'Emergency' && req.status === 'Pending'
                  ? 'border-red-300 dark:border-red-900/70'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                      {req.patientName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      <span className="font-mono">{req.id}</span> · {req.hospital}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-xl font-bold text-red-700 dark:text-red-400">
                      {req.bloodGroup}
                    </span>
                    <p className="text-xs font-mono text-slate-600 dark:text-slate-300">
                      {req.unitsRequired} {req.unitsRequired === 1 ? 'Unit' : 'Units'}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  <span className={getUrgencyClass(req.urgency)}>{req.urgency}</span>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className={getRequestStatusClass(req.status)}>{req.status}</span>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Req: {formatDisplayDate(req.requestDate)}
                  </span>
                </div>
              </div>

              <div
                className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Attendant: {req.attendantName}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={buildTelUrl(req.attendantMobile)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#15803D] hover:bg-[#166534] text-xs font-medium text-white"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Request Detail Modal */}
      <Modal
        open={Boolean(selectedReq)}
        onClose={() => setSelectedReqId(null)}
        title={selectedReq?.patientName ?? 'Request Details'}
        subtitle={selectedReq ? `${selectedReq.id} · ${selectedReq.hospital}` : ''}
        maxWidth="xl"
        footer={
          selectedReq && (
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(selectedReq)}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-red-200 dark:border-red-900/70 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {selectedReq.status === 'Pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateRequestStatus(selectedReq.id, 'Rejected')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => updateRequestStatus(selectedReq.id, 'Approved')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-emerald-700 hover:bg-emerald-800 text-xs font-medium text-white"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  </>
                )}
                {(selectedReq.status === 'Approved' || selectedReq.status === 'Pending') && (
                  <button
                    type="button"
                    onClick={() => setConfirmIssueReq(selectedReq)}
                    disabled={selectedReqStock < selectedReq.unitsRequired}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-red-700 hover:bg-red-800 disabled:opacity-45 text-xs font-medium text-white"
                    title={
                      selectedReqStock < selectedReq.unitsRequired
                        ? 'Insufficient stock available'
                        : 'Issue blood & complete request'
                    }
                  >
                    <Syringe className="w-3.5 h-3.5" />
                    Issue & Complete
                  </button>
                )}
              </div>
            </div>
          )
        }
      >
        {selectedReq && (
          <div className="space-y-5">
            {selectedReqStock < selectedReq.unitsRequired &&
              selectedReq.status !== 'Completed' &&
              selectedReq.status !== 'Rejected' && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-800 dark:text-red-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Insufficient stock warning: {selectedReq.bloodGroup} currently has{' '}
                    <span className="font-mono font-semibold">{selectedReqStock}</span> units
                    available, but this request needs{' '}
                    <span className="font-mono font-semibold">{selectedReq.unitsRequired}</span>.
                  </span>
                </div>
              )}

            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <dt className="text-xs text-slate-400 dark:text-slate-500">Blood Group</dt>
                <dd className="font-mono text-lg font-bold text-red-700 dark:text-red-400 mt-0.5">
                  {selectedReq.bloodGroup}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 dark:text-slate-500">Required Units</dt>
                <dd className="font-mono text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedReq.unitsRequired}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 dark:text-slate-500">Available Stock</dt>
                <dd className="font-mono text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedReqStock}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 dark:text-slate-500">Patient Age</dt>
                <dd className="text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedReq.patientAge} yrs
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 dark:text-slate-500">Urgency</dt>
                <dd className={`mt-0.5 ${getUrgencyClass(selectedReq.urgency)}`}>
                  {selectedReq.urgency}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 dark:text-slate-500">Status</dt>
                <dd className={`mt-0.5 ${getRequestStatusClass(selectedReq.status)}`}>
                  {selectedReq.status}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 dark:text-slate-500">Attendant Name</dt>
                <dd className="text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedReq.attendantName}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-400 dark:text-slate-500">Attendant Mobile</dt>
                <dd className="font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatMobileDisplay(selectedReq.attendantMobile, selectedReq.isDemoData)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 dark:text-slate-500">Request Date</dt>
                <dd className="text-slate-700 dark:text-slate-200 mt-0.5">
                  {formatDisplayDate(selectedReq.requestDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 dark:text-slate-500">Required Date</dt>
                <dd className="text-slate-700 dark:text-slate-200 mt-0.5">
                  {formatDisplayDate(selectedReq.requiredDate)}
                </dd>
              </div>
              {selectedReq.notes && (
                <div className="col-span-2 sm:col-span-3">
                  <dt className="text-xs text-slate-400 dark:text-slate-500">Additional Notes</dt>
                  <dd className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {selectedReq.notes}
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
              <a
                href={buildTelUrl(selectedReq.attendantMobile)}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Phone className="w-4 h-4" />
                Call Attendant
              </a>
              <button
                type="button"
                onClick={() =>
                  openWhatsAppModal({
                    phone: selectedReq.attendantMobile,
                    recipientName: selectedReq.attendantName,
                    defaultTemplate:
                      selectedReq.urgency === 'Emergency' ? 'emergency_request' : 'blood_request',
                    request: selectedReq,
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#15803D] hover:bg-[#166534] text-xs font-medium text-white"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Details
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* New Blood Request Form Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title="New Blood Request"
        subtitle="New requests are saved with Pending status"
        maxWidth="xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="blood-request-form"
              className="px-5 py-2 min-h-[40px] rounded-lg bg-red-700 hover:bg-red-800 text-sm font-medium text-white"
            >
              Submit Request
            </button>
          </>
        }
      >
        <form id="blood-request-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {showInsufficientWarning && (
            <div className="sm:col-span-2 flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Warning: Only <span className="font-mono font-semibold">{stockForSelected}</span>{' '}
                {stockForSelected === 1 ? 'unit' : 'units'} of {bloodGroup} currently available. You
                may still submit this request as Pending for donor coordination.
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Patient Name *
            </label>
            <input
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            />
            {formErrors.patientName && (
              <p className="text-xs text-red-600 mt-1">{formErrors.patientName}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Patient Age *
            </label>
            <input
              type="number"
              min={0}
              max={120}
              value={patientAge}
              onChange={(e) => setPatientAge(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            />
            {formErrors.patientAge && (
              <p className="text-xs text-red-600 mt-1">{formErrors.patientAge}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Blood Group Required *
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
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              In stock: <span className="font-mono font-semibold">{stockForSelected}</span> units
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Required Units *
            </label>
            <input
              type="number"
              min={1}
              value={unitsRequired}
              onChange={(e) => setUnitsRequired(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm font-mono text-slate-900 dark:text-white"
            />
            {formErrors.unitsRequired && (
              <p className="text-xs text-red-600 mt-1">{formErrors.unitsRequired}</p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Hospital Name *
            </label>
            <input
              type="text"
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            />
            {formErrors.hospital && (
              <p className="text-xs text-red-600 mt-1">{formErrors.hospital}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Attendant Name *
            </label>
            <input
              type="text"
              value={attendantName}
              onChange={(e) => setAttendantName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            />
            {formErrors.attendantName && (
              <p className="text-xs text-red-600 mt-1">{formErrors.attendantName}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Attendant Mobile Number *
            </label>
            <input
              type="tel"
              value={attendantMobile}
              onChange={(e) => setAttendantMobile(e.target.value)}
              placeholder="9800000299"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm font-mono text-slate-900 dark:text-white"
            />
            {formErrors.attendantMobile && (
              <p className="text-xs text-red-600 mt-1">{formErrors.attendantMobile}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Urgency *
            </label>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as RequestUrgency)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            >
              <option value="Normal">Normal</option>
              <option value="Urgent">Urgent</option>
              <option value="Emergency">Emergency</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Required Date *
            </label>
            <input
              type="date"
              value={requiredDate}
              onChange={(e) => setRequiredDate(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            />
            {formErrors.requiredDate && (
              <p className="text-xs text-red-600 mt-1">{formErrors.requiredDate}</p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Additional Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-white"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmIssueReq)}
        onClose={() => setConfirmIssueReq(null)}
        onConfirm={() => {
          if (!confirmIssueReq) return;
          issueBlood({
            bloodGroup: confirmIssueReq.bloodGroup,
            units: confirmIssueReq.unitsRequired,
            patientName: confirmIssueReq.patientName,
            hospital: confirmIssueReq.hospital,
            requestId: confirmIssueReq.id,
            notes: `Fulfilled request ${confirmIssueReq.id}`,
          });
          setSelectedReqId(null);
        }}
        title="Confirm blood issue?"
        description={`Issue ${confirmIssueReq?.unitsRequired ?? 0} unit(s) of ${confirmIssueReq?.bloodGroup ?? ''} for ${confirmIssueReq?.patientName ?? ''} and mark request ${confirmIssueReq?.id ?? ''} as Completed?`}
        confirmLabel="Issue Blood"
        tone="primary"
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteRequest(deleteTarget.id);
            setSelectedReqId(null);
          }
        }}
        title="Delete blood request?"
        description={`Remove request ${deleteTarget?.id ?? ''} for ${deleteTarget?.patientName ?? ''}?`}
        confirmLabel="Delete Request"
      />
    </div>
  );
}
