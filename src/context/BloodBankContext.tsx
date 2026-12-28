import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_DEMO_DATABASE } from '../data/seedData';
import type {
  AppNotification,
  AppSettings,
  AuthSession,
  BloodBankDatabase,
  BloodGroup,
  BloodRequest,
  Donation,
  Donor,
  NavTab,
  NotificationCategory,
  RequestStatus,
  StockTransaction,
} from '../types/bloodBank';
import { generateId, getStockStatus, todayISO } from '../utils/format';
import type { WhatsAppPayload } from '../utils/whatsapp';

const DB_STORAGE_KEY = 'kcbb_offline_db_v1';
const AUTH_REMEMBER_KEY = 'kcbb_auth_remember_v1';
const AUTH_SESSION_KEY = 'kcbb_auth_session_v1';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info' | 'warning';
}

interface ActionResult {
  ok: boolean;
  message: string;
}

interface BloodBankContextValue {
  db: BloodBankDatabase;
  session: AuthSession | null;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  toasts: ToastMessage[];
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  whatsAppModal: WhatsAppPayload | null;
  openWhatsAppModal: (payload: WhatsAppPayload) => void;
  closeWhatsAppModal: () => void;

  // Auth
  login: (username: string, remember: boolean) => void;
  logout: () => void;

  // Donors
  addDonor: (donor: Omit<Donor, 'id' | 'createdAt' | 'isDemoData'>) => ActionResult;
  updateDonor: (id: string, updates: Partial<Omit<Donor, 'id' | 'createdAt'>>) => ActionResult;
  deleteDonor: (id: string) => ActionResult;

  // Donations (auto-updates stock!)
  addDonation: (donation: Omit<Donation, 'id' | 'createdAt' | 'isDemoData'>) => ActionResult;
  updateDonation: (id: string, updates: Partial<Omit<Donation, 'id' | 'createdAt'>>) => ActionResult;
  deleteDonation: (id: string) => ActionResult;

  // Stock & Blood Issue
  adjustStock: (params: {
    bloodGroup: BloodGroup;
    mode: 'add' | 'remove' | 'set';
    units: number;
    notes: string;
    referenceId?: string;
  }) => ActionResult;
  issueBlood: (params: {
    bloodGroup: BloodGroup;
    units: number;
    patientName: string;
    hospital: string;
    requestId?: string;
    notes: string;
  }) => ActionResult;

  // Requests
  addRequest: (
    req: Omit<BloodRequest, 'id' | 'status' | 'requestDate' | 'createdAt' | 'isDemoData'>,
  ) => ActionResult;
  updateRequestStatus: (id: string, status: RequestStatus) => ActionResult;
  deleteRequest: (id: string) => ActionResult;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  unreadNotificationCount: number;

  // Settings & Data
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetDemoData: () => void;
}

const BloodBankContext = createContext<BloodBankContextValue | null>(null);

function loadInitialDb(): BloodBankDatabase {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) return INITIAL_DEMO_DATABASE;
    const parsed = JSON.parse(raw) as Partial<BloodBankDatabase>;
    if (!parsed.stock || !parsed.donors || !parsed.settings) {
      return INITIAL_DEMO_DATABASE;
    }
    return {
      donors: parsed.donors ?? INITIAL_DEMO_DATABASE.donors,
      donations: parsed.donations ?? INITIAL_DEMO_DATABASE.donations,
      stock: parsed.stock ?? INITIAL_DEMO_DATABASE.stock,
      requests: parsed.requests ?? INITIAL_DEMO_DATABASE.requests,
      transactions: parsed.transactions ?? INITIAL_DEMO_DATABASE.transactions,
      notifications: parsed.notifications ?? INITIAL_DEMO_DATABASE.notifications,
      settings: {
        ...INITIAL_DEMO_DATABASE.settings,
        ...parsed.settings,
      },
    };
  } catch {
    return INITIAL_DEMO_DATABASE;
  }
}

function loadInitialSession(): AuthSession | null {
  try {
    const remembered = localStorage.getItem(AUTH_REMEMBER_KEY);
    if (remembered) return JSON.parse(remembered) as AuthSession;
    const temp = sessionStorage.getItem(AUTH_SESSION_KEY);
    if (temp) return JSON.parse(temp) as AuthSession;
  } catch {
    return null;
  }
  return null;
}

function buildNotification(
  title: string,
  message: string,
  category: NotificationCategory,
  targetTab?: NavTab,
): AppNotification {
  return {
    id: generateId('NTF'),
    title,
    message,
    category,
    read: false,
    createdAt: new Date().toISOString(),
    targetTab,
  };
}

export function BloodBankProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<BloodBankDatabase>(loadInitialDb);
  const [session, setSession] = useState<AuthSession | null>(loadInitialSession);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [whatsAppModal, setWhatsAppModal] = useState<WhatsAppPayload | null>(null);

  // Persist database offline in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [db]);

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    const applyTheme = () => {
      const root = document.documentElement;
      const mode = db.settings.theme;
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = mode === 'dark' || (mode === 'system' && prefersDark);
      root.classList.toggle('dark', isDark);
    };

    applyTheme();
    if (db.settings.theme !== 'system') return;

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [db.settings.theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = generateId('TST');
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const openWhatsAppModal = useCallback((payload: WhatsAppPayload) => {
    setWhatsAppModal(payload);
  }, []);

  const closeWhatsAppModal = useCallback(() => {
    setWhatsAppModal(null);
  }, []);

  const login = useCallback(
    (username: string, remember: boolean) => {
      const nextSession: AuthSession = {
        username: username.trim().toLowerCase(),
        displayName: db.settings.adminDisplayName,
        role: db.settings.adminRole,
        loggedInAt: new Date().toISOString(),
        remembered: remember,
      };
      setSession(nextSession);
      if (remember) {
        localStorage.setItem(AUTH_REMEMBER_KEY, JSON.stringify(nextSession));
        sessionStorage.removeItem(AUTH_SESSION_KEY);
      } else {
        sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(nextSession));
        localStorage.removeItem(AUTH_REMEMBER_KEY);
      }
      setActiveTab('dashboard');
      showToast('Signed in to Kabir Chaura Blood Bank.', 'success');
    },
    [db.settings.adminDisplayName, db.settings.adminRole, showToast],
  );

  const logout = useCallback(() => {
    setSession(null);
    localStorage.removeItem(AUTH_REMEMBER_KEY);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    setActiveTab('dashboard');
    showToast('You have been logged out.', 'info');
  }, [showToast]);

  // Maybe append low/critical stock alert
  const maybeStockAlerts = useCallback(
    (
      bloodGroup: BloodGroup,
      newUnits: number,
      settings: AppSettings,
      existing: AppNotification[],
    ): AppNotification[] => {
      if (!settings.notificationsEnabled) return existing;
      const status = getStockStatus(
        newUnits,
        settings.lowStockThreshold,
        settings.criticalStockThreshold,
      );
      if (status === 'Out of Stock') {
        return [
          buildNotification(
            `${bloodGroup} blood stock is out of stock`,
            `${bloodGroup} reached 0 units. Arrange voluntary donations immediately.`,
            'critical_stock',
            'stock',
          ),
          ...existing,
        ].slice(0, 50);
      }
      if (status === 'Critical') {
        return [
          buildNotification(
            `${bloodGroup} blood stock is critically low`,
            `Only ${newUnits} ${newUnits === 1 ? 'unit' : 'units'} of ${bloodGroup} remaining.`,
            'critical_stock',
            'stock',
          ),
          ...existing,
        ].slice(0, 50);
      }
      if (status === 'Low Stock') {
        return [
          buildNotification(
            `${bloodGroup} blood stock is low`,
            `${bloodGroup} dropped to ${newUnits} units (threshold: ${settings.lowStockThreshold}).`,
            'low_stock',
            'stock',
          ),
          ...existing,
        ].slice(0, 50);
      }
      return existing;
    },
    [],
  );

  const addDonor = useCallback(
    (donorInput: Omit<Donor, 'id' | 'createdAt' | 'isDemoData'>): ActionResult => {
      const newDonor: Donor = {
        ...donorInput,
        id: generateId('DNR'),
        isDemoData: false,
        createdAt: new Date().toISOString(),
      };
      setDb((prev) => ({
        ...prev,
        donors: [newDonor, ...prev.donors],
      }));
      showToast('Donor registered successfully.', 'success');
      return { ok: true, message: 'Donor registered successfully.' };
    },
    [showToast],
  );

  const updateDonor = useCallback(
    (id: string, updates: Partial<Omit<Donor, 'id' | 'createdAt'>>): ActionResult => {
      setDb((prev) => ({
        ...prev,
        donors: prev.donors.map((d) => (d.id === id ? { ...d, ...updates } : d)),
        donations: updates.name
          ? prev.donations.map((don) =>
              don.donorId === id ? { ...don, donorName: updates.name ?? don.donorName } : don,
            )
          : prev.donations,
      }));
      showToast('Donor profile updated.', 'success');
      return { ok: true, message: 'Donor profile updated.' };
    },
    [showToast],
  );

  const deleteDonor = useCallback(
    (id: string): ActionResult => {
      setDb((prev) => ({
        ...prev,
        donors: prev.donors.filter((d) => d.id !== id),
      }));
      showToast('Donor record deleted.', 'info');
      return { ok: true, message: 'Donor record deleted.' };
    },
    [showToast],
  );

  const addDonation = useCallback(
    (input: Omit<Donation, 'id' | 'createdAt' | 'isDemoData'>): ActionResult => {
      if (input.units <= 0) {
        return { ok: false, message: 'Units donated must be greater than zero.' };
      }
      const donationId = generateId('DON');
      const now = new Date().toISOString();
      setDb((prev) => {
        const newDonation: Donation = {
          ...input,
          id: donationId,
          isDemoData: false,
          createdAt: now,
        };
        const targetStock = prev.stock.find((s) => s.bloodGroup === input.bloodGroup);
        const prevUnits = targetStock?.unitsAvailable ?? 0;
        const newUnits = prevUnits + input.units;

        const nextStock = prev.stock.map((s) =>
          s.bloodGroup === input.bloodGroup
            ? {
                ...s,
                unitsAvailable: newUnits,
                totalDonated: s.totalDonated + input.units,
                lastUpdated: now,
              }
            : s,
        );

        const nextTxn: StockTransaction = {
          id: generateId('TXN'),
          bloodGroup: input.bloodGroup,
          type: 'Donation',
          units: input.units,
          previousUnits: prevUnits,
          newUnits,
          referenceId: donationId,
          date: now,
          notes: `Donation from ${input.donorName} (${input.center})`,
        };

        // Sync donor's lastDonationDate if newer
        const nextDonors = prev.donors.map((d) => {
          if (d.id !== input.donorId) return d;
          const isNewer = !d.lastDonationDate || input.donationDate >= d.lastDonationDate;
          return isNewer ? { ...d, lastDonationDate: input.donationDate } : d;
        });

        const nextNotifications = prev.settings.notificationsEnabled
          ? [
              buildNotification(
                'Successful donation entry',
                `${input.units} ${input.units === 1 ? 'unit' : 'units'} of ${input.bloodGroup} from ${input.donorName} added to stock.`,
                'donation',
                'donations',
              ),
              ...prev.notifications,
            ].slice(0, 50)
          : prev.notifications;

        return {
          ...prev,
          donors: nextDonors,
          donations: [newDonation, ...prev.donations],
          stock: nextStock,
          transactions: [nextTxn, ...prev.transactions],
          notifications: nextNotifications,
        };
      });
      showToast(`Donation recorded. ${input.bloodGroup} stock increased by ${input.units}.`, 'success');
      return { ok: true, message: 'Donation recorded and stock updated.' };
    },
    [showToast],
  );

  const updateDonation = useCallback(
    (id: string, updates: Partial<Omit<Donation, 'id' | 'createdAt'>>): ActionResult => {
      let ok = true;
      let errMsg = '';
      setDb((prev) => {
        const existing = prev.donations.find((d) => d.id === id);
        if (!existing) return prev;
        const nextUnitsVal = updates.units ?? existing.units;
        const nextGroup = updates.bloodGroup ?? existing.bloodGroup;
        if (nextUnitsVal <= 0) {
          ok = false;
          errMsg = 'Units must be greater than zero.';
          return prev;
        }
        const now = new Date().toISOString();
        let nextStock = prev.stock.map((s) => ({ ...s }));
        if (nextGroup === existing.bloodGroup) {
          const delta = nextUnitsVal - existing.units;
          const target = nextStock.find((s) => s.bloodGroup === nextGroup);
          if (target && target.unitsAvailable + delta < 0) {
            ok = false;
            errMsg = 'Updating this donation would cause negative stock.';
            return prev;
          }
          nextStock = nextStock.map((s) =>
            s.bloodGroup === nextGroup
              ? {
                  ...s,
                  unitsAvailable: s.unitsAvailable + delta,
                  totalDonated: Math.max(0, s.totalDonated + delta),
                  lastUpdated: now,
                }
              : s,
          );
        } else {
          const oldItem = nextStock.find((s) => s.bloodGroup === existing.bloodGroup);
          if (oldItem && oldItem.unitsAvailable - existing.units < 0) {
            ok = false;
            errMsg = `Cannot move donation from ${existing.bloodGroup}; stock would become negative.`;
            return prev;
          }
          nextStock = nextStock.map((s) => {
            if (s.bloodGroup === existing.bloodGroup) {
              return {
                ...s,
                unitsAvailable: s.unitsAvailable - existing.units,
                totalDonated: Math.max(0, s.totalDonated - existing.units),
                lastUpdated: now,
              };
            }
            if (s.bloodGroup === nextGroup) {
              return {
                ...s,
                unitsAvailable: s.unitsAvailable + nextUnitsVal,
                totalDonated: s.totalDonated + nextUnitsVal,
                lastUpdated: now,
              };
            }
            return s;
          });
        }
        const nextDonations = prev.donations.map((d) =>
          d.id === id ? { ...d, ...updates } : d,
        );
        return {
          ...prev,
          donations: nextDonations,
          stock: nextStock,
        };
      });
      if (!ok) {
        showToast(errMsg, 'error');
        return { ok: false, message: errMsg };
      }
      showToast('Donation record updated.', 'success');
      return { ok: true, message: 'Donation record updated.' };
    },
    [showToast],
  );

  const deleteDonation = useCallback(
    (id: string): ActionResult => {
      let ok = true;
      let errMsg = '';
      setDb((prev) => {
        const existing = prev.donations.find((d) => d.id === id);
        if (!existing) return prev;
        const target = prev.stock.find((s) => s.bloodGroup === existing.bloodGroup);
        if (target && target.unitsAvailable - existing.units < 0) {
          ok = false;
          errMsg = `Cannot delete: ${existing.bloodGroup} stock would become negative.`;
          return prev;
        }
        const now = new Date().toISOString();
        const nextStock = prev.stock.map((s) =>
          s.bloodGroup === existing.bloodGroup
            ? {
                ...s,
                unitsAvailable: Math.max(0, s.unitsAvailable - existing.units),
                totalDonated: Math.max(0, s.totalDonated - existing.units),
                lastUpdated: now,
              }
            : s,
        );
        const txn: StockTransaction = {
          id: generateId('TXN'),
          bloodGroup: existing.bloodGroup,
          type: 'Manual Remove',
          units: existing.units,
          previousUnits: target?.unitsAvailable ?? 0,
          newUnits: Math.max(0, (target?.unitsAvailable ?? 0) - existing.units),
          referenceId: existing.id,
          date: now,
          notes: `Deleted donation entry for ${existing.donorName}`,
        };
        return {
          ...prev,
          donations: prev.donations.filter((d) => d.id !== id),
          stock: nextStock,
          transactions: [txn, ...prev.transactions],
        };
      });
      if (!ok) {
        showToast(errMsg, 'error');
        return { ok: false, message: errMsg };
      }
      showToast('Donation entry removed and stock adjusted.', 'info');
      return { ok: true, message: 'Donation entry removed.' };
    },
    [showToast],
  );

  const adjustStock = useCallback(
    (params: {
      bloodGroup: BloodGroup;
      mode: 'add' | 'remove' | 'set';
      units: number;
      notes: string;
      referenceId?: string;
    }): ActionResult => {
      const current = db.stock.find((s) => s.bloodGroup === params.bloodGroup);
      if (!current) return { ok: false, message: 'Blood group not found.' };
      if (!Number.isFinite(params.units) || params.units < 0) {
        return { ok: false, message: 'Units must be a valid non-negative number.' };
      }
      if ((params.mode === 'add' || params.mode === 'remove') && params.units <= 0) {
        return { ok: false, message: 'Units must be greater than zero.' };
      }

      let newUnits = current.unitsAvailable;
      let deltaUnits = params.units;
      let type: StockTransaction['type'] = 'Manual Add';

      if (params.mode === 'add') {
        newUnits = current.unitsAvailable + params.units;
        type = 'Manual Add';
      } else if (params.mode === 'remove') {
        if (current.unitsAvailable - params.units < 0) {
          showToast('Insufficient blood stock. Stock cannot become negative.', 'error');
          return { ok: false, message: 'Insufficient blood stock. Stock cannot become negative.' };
        }
        newUnits = current.unitsAvailable - params.units;
        type = 'Manual Remove';
      } else {
        newUnits = params.units;
        deltaUnits = Math.abs(newUnits - current.unitsAvailable);
        type = newUnits >= current.unitsAvailable ? 'Manual Add' : 'Manual Remove';
      }

      const now = new Date().toISOString();
      setDb((prev) => {
        const nextStock = prev.stock.map((s) =>
          s.bloodGroup === params.bloodGroup
            ? {
                ...s,
                unitsAvailable: newUnits,
                totalDonated:
                  params.mode === 'add' ? s.totalDonated + params.units : s.totalDonated,
                lastUpdated: now,
              }
            : s,
        );
        const txn: StockTransaction = {
          id: generateId('TXN'),
          bloodGroup: params.bloodGroup,
          type,
          units: deltaUnits,
          previousUnits: current.unitsAvailable,
          newUnits,
          referenceId: params.referenceId ?? 'MANUAL-ADJ',
          date: now,
          notes:
            params.notes.trim() ||
            `Stock ${params.mode === 'set' ? 'updated' : `${params.mode}ed`} by admin`,
        };
        const nextNotifications =
          newUnits < current.unitsAvailable
            ? maybeStockAlerts(params.bloodGroup, newUnits, prev.settings, prev.notifications)
            : prev.notifications;

        return {
          ...prev,
          stock: nextStock,
          transactions: [txn, ...prev.transactions],
          notifications: nextNotifications,
        };
      });

      showToast(`${params.bloodGroup} stock updated to ${newUnits} units.`, 'success');
      return { ok: true, message: `${params.bloodGroup} stock updated to ${newUnits} units.` };
    },
    [db.stock, maybeStockAlerts, showToast],
  );

  const issueBlood = useCallback(
    (params: {
      bloodGroup: BloodGroup;
      units: number;
      patientName: string;
      hospital: string;
      requestId?: string;
      notes: string;
    }): ActionResult => {
      if (params.units <= 0) {
        return { ok: false, message: 'Issued units must be greater than zero.' };
      }
      const current = db.stock.find((s) => s.bloodGroup === params.bloodGroup);
      if (!current) return { ok: false, message: 'Blood group not found.' };
      if (current.unitsAvailable < params.units) {
        showToast('Insufficient blood stock.', 'error');
        return { ok: false, message: 'Insufficient blood stock.' };
      }
      const newUnits = current.unitsAvailable - params.units;
      const now = new Date().toISOString();

      setDb((prev) => {
        const nextStock = prev.stock.map((s) =>
          s.bloodGroup === params.bloodGroup
            ? {
                ...s,
                unitsAvailable: newUnits,
                totalIssued: s.totalIssued + params.units,
                lastUpdated: now,
              }
            : s,
        );
        const txn: StockTransaction = {
          id: generateId('TXN'),
          bloodGroup: params.bloodGroup,
          type: 'Blood Issue',
          units: params.units,
          previousUnits: current.unitsAvailable,
          newUnits,
          referenceId: params.requestId || 'DIRECT-ISSUE',
          date: now,
          notes:
            params.notes.trim() ||
            `Issued for ${params.patientName} at ${params.hospital}`,
        };
        const nextRequests = params.requestId
          ? prev.requests.map((r) =>
              r.id === params.requestId
                ? { ...r, status: 'Completed' as RequestStatus, issuedUnits: params.units }
                : r,
            )
          : prev.requests;
        const nextNotifications = maybeStockAlerts(
          params.bloodGroup,
          newUnits,
          prev.settings,
          prev.notifications,
        );
        return {
          ...prev,
          stock: nextStock,
          requests: nextRequests,
          transactions: [txn, ...prev.transactions],
          notifications: nextNotifications,
        };
      });

      showToast(
        `Issued ${params.units} ${params.units === 1 ? 'unit' : 'units'} of ${params.bloodGroup}.`,
        'success',
      );
      return { ok: true, message: 'Blood issued successfully.' };
    },
    [db.stock, maybeStockAlerts, showToast],
  );

  const addRequest = useCallback(
    (
      reqInput: Omit<BloodRequest, 'id' | 'status' | 'requestDate' | 'createdAt' | 'isDemoData'>,
    ): ActionResult => {
      const id = generateId('REQ');
      const now = new Date().toISOString();
      const newReq: BloodRequest = {
        ...reqInput,
        id,
        status: 'Pending',
        requestDate: todayISO(),
        isDemoData: false,
        createdAt: now,
      };
      setDb((prev) => {
        const nextNotifications = prev.settings.notificationsEnabled
          ? [
              buildNotification(
                reqInput.urgency === 'Emergency'
                  ? 'Emergency blood request received'
                  : 'New pending blood request',
                `${reqInput.patientName} needs ${reqInput.unitsRequired} ${reqInput.unitsRequired === 1 ? 'unit' : 'units'} of ${reqInput.bloodGroup} at ${reqInput.hospital}.`,
                reqInput.urgency === 'Emergency' ? 'emergency_request' : 'pending_request',
                'requests',
              ),
              ...prev.notifications,
            ].slice(0, 50)
          : prev.notifications;
        return {
          ...prev,
          requests: [newReq, ...prev.requests],
          notifications: nextNotifications,
        };
      });
      showToast('Blood request submitted as Pending.', 'success');
      return { ok: true, message: 'Blood request submitted successfully.' };
    },
    [showToast],
  );

  const updateRequestStatus = useCallback(
    (id: string, status: RequestStatus): ActionResult => {
      setDb((prev) => ({
        ...prev,
        requests: prev.requests.map((r) => (r.id === id ? { ...r, status } : r)),
      }));
      showToast(`Request marked as ${status}.`, 'success');
      return { ok: true, message: `Request marked as ${status}.` };
    },
    [showToast],
  );

  const deleteRequest = useCallback(
    (id: string): ActionResult => {
      setDb((prev) => ({
        ...prev,
        requests: prev.requests.filter((r) => r.id !== id),
      }));
      showToast('Request deleted.', 'info');
      return { ok: true, message: 'Request deleted.' };
    },
    [showToast],
  );

  const markNotificationRead = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read.', 'info');
  }, [showToast]);

  const clearNotifications = useCallback(() => {
    setDb((prev) => ({ ...prev, notifications: [] }));
    showToast('Notifications cleared.', 'info');
  }, [showToast]);

  const updateSettings = useCallback(
    (updates: Partial<AppSettings>) => {
      setDb((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
      }));
      showToast('Settings saved.', 'success');
    },
    [showToast],
  );

  const resetDemoData = useCallback(() => {
    setDb((prev) => ({
      ...INITIAL_DEMO_DATABASE,
      settings: {
        ...INITIAL_DEMO_DATABASE.settings,
        theme: prev.settings.theme,
      },
    }));
    showToast('Demo database restored to initial sample records.', 'info');
  }, [showToast]);

  const unreadNotificationCount = useMemo(
    () => db.notifications.filter((n) => !n.read).length,
    [db.notifications],
  );

  const value = useMemo<BloodBankContextValue>(
    () => ({
      db,
      session,
      activeTab,
      setActiveTab,
      toasts,
      showToast,
      dismissToast,
      whatsAppModal,
      openWhatsAppModal,
      closeWhatsAppModal,
      login,
      logout,
      addDonor,
      updateDonor,
      deleteDonor,
      addDonation,
      updateDonation,
      deleteDonation,
      adjustStock,
      issueBlood,
      addRequest,
      updateRequestStatus,
      deleteRequest,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      unreadNotificationCount,
      updateSettings,
      resetDemoData,
    }),
    [
      db,
      session,
      activeTab,
      toasts,
      showToast,
      dismissToast,
      whatsAppModal,
      openWhatsAppModal,
      closeWhatsAppModal,
      login,
      logout,
      addDonor,
      updateDonor,
      deleteDonor,
      addDonation,
      updateDonation,
      deleteDonation,
      adjustStock,
      issueBlood,
      addRequest,
      updateRequestStatus,
      deleteRequest,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      unreadNotificationCount,
      updateSettings,
      resetDemoData,
    ],
  );

  return <BloodBankContext.Provider value={value}>{children}</BloodBankContext.Provider>;
}

export function useBloodBank(): BloodBankContextValue {
  const ctx = useContext(BloodBankContext);
  if (!ctx) throw new Error('useBloodBank must be used inside BloodBankProvider');
  return ctx;
}
