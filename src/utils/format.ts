import { BLOOD_GROUPS, type BloodGroup, type StockStatus } from '../types/bloodBank';

export function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return 'Never';
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoStr: string): string {
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return isoStr;
  return parsed.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${stamp}${rand}`;
}

export function getStockStatus(
  units: number,
  lowThreshold: number,
  criticalThreshold: number,
): StockStatus {
  if (units <= 0) return 'Out of Stock';
  if (units <= criticalThreshold) return 'Critical';
  if (units <= lowThreshold) return 'Low Stock';
  return 'Available';
}

export function getStockStatusClasses(status: StockStatus): {
  text: string;
  bar: string;
  subtleBg: string;
  border: string;
} {
  switch (status) {
    case 'Available':
      return {
        text: 'text-emerald-700 dark:text-emerald-400',
        bar: 'bg-emerald-600 dark:bg-emerald-500',
        subtleBg: 'bg-emerald-50 dark:bg-emerald-950/35',
        border: 'border-emerald-200/80 dark:border-emerald-900/60',
      };
    case 'Low Stock':
      return {
        text: 'text-amber-700 dark:text-amber-400',
        bar: 'bg-amber-500 dark:bg-amber-400',
        subtleBg: 'bg-amber-50 dark:bg-amber-950/35',
        border: 'border-amber-200/80 dark:border-amber-900/60',
      };
    case 'Critical':
      return {
        text: 'text-red-700 dark:text-red-400',
        bar: 'bg-red-600 dark:bg-red-500',
        subtleBg: 'bg-red-50 dark:bg-red-950/40',
        border: 'border-red-200 dark:border-red-900/70',
      };
    case 'Out of Stock':
      return {
        text: 'text-slate-700 dark:text-slate-300',
        bar: 'bg-slate-400 dark:bg-slate-600',
        subtleBg: 'bg-slate-100 dark:bg-slate-800/70',
        border: 'border-slate-300 dark:border-slate-700',
      };
  }
}

export function getDonorEligibility(
  lastDonationDate?: string,
  referenceDate?: string,
): { eligible: boolean; label: string; daysSince: number | null; nextEligibleDate?: string } {
  if (!lastDonationDate) {
    return { eligible: true, label: 'Eligible', daysSince: null };
  }
  const ref = referenceDate ? new Date(`${referenceDate}T00:00:00`) : new Date();
  const last = new Date(`${lastDonationDate}T00:00:00`);
  if (Number.isNaN(last.getTime())) {
    return { eligible: true, label: 'Eligible', daysSince: null };
  }
  const diffDays = Math.floor((ref.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  // For demo clarity on Jitendra Patel (15 Dec 2026) keep records clearly marked
  if (diffDays < 0 || diffDays >= 90) {
    return { eligible: true, label: 'Eligible', daysSince: Math.max(diffDays, 0) };
  }
  const next = new Date(last.getTime() + 90 * 24 * 60 * 60 * 1000);
  return {
    eligible: false,
    label: 'Cooldown',
    daysSince: diffDays,
    nextEligibleDate: formatShortDate(next.toISOString().slice(0, 10)),
  };
}

export function isValidIndianMobile(mobile: string): boolean {
  const digits = mobile.replace(/\D/g, '');
  // Accept 10 digits or 91 + 10 digits; allow demo 980000xxxx numbers
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(local);
}

export function normalizeIndianMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits.slice(0, 10);
}

export function formatMobileDisplay(mobile: string, isDemo?: boolean): string {
  const clean = normalizeIndianMobile(mobile);
  const formatted =
    clean.length === 10 ? `+91 ${clean.slice(0, 5)} ${clean.slice(5)}` : mobile;
  return isDemo ? `${formatted} (Demo)` : formatted;
}

export function isValidBloodGroup(group: string): group is BloodGroup {
  return (BLOOD_GROUPS as readonly string[]).includes(group);
}

export function getUrgencyClass(urgency: 'Normal' | 'Urgent' | 'Emergency'): string {
  switch (urgency) {
    case 'Emergency':
      return 'text-red-700 dark:text-red-400 font-semibold';
    case 'Urgent':
      return 'text-amber-700 dark:text-amber-400 font-semibold';
    default:
      return 'text-slate-600 dark:text-slate-300 font-medium';
  }
}

export function getRequestStatusClass(
  status: 'Pending' | 'Approved' | 'Rejected' | 'Completed',
): string {
  switch (status) {
    case 'Approved':
      return 'text-emerald-700 dark:text-emerald-400 font-semibold';
    case 'Completed':
      return 'text-sky-700 dark:text-sky-400 font-semibold';
    case 'Rejected':
      return 'text-slate-500 dark:text-slate-400 font-medium';
    default:
      return 'text-amber-700 dark:text-amber-400 font-semibold';
  }
}
