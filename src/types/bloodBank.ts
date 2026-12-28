export const BLOOD_GROUPS = [
  'A+',
  'A-',
  'B+',
  'B-',
  'O+',
  'O-',
  'AB+',
  'AB-',
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export type Gender = 'Male' | 'Female' | 'Other';

export type StockStatus = 'Available' | 'Low Stock' | 'Critical' | 'Out of Stock';

export type RequestUrgency = 'Normal' | 'Urgent' | 'Emergency';

export type RequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Completed';

export type StockTransactionType = 'Donation' | 'Manual Add' | 'Manual Remove' | 'Blood Issue';

export type ThemeMode = 'light' | 'dark' | 'system';

export type NotificationCategory =
  | 'low_stock'
  | 'critical_stock'
  | 'emergency_request'
  | 'pending_request'
  | 'donation';

export type NavTab =
  | 'dashboard'
  | 'donors'
  | 'stock'
  | 'requests'
  | 'more'
  | 'availability'
  | 'donations'
  | 'reports'
  | 'notifications'
  | 'android'
  | 'settings';

export interface Donor {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  bloodGroup: BloodGroup;
  mobile: string;
  email?: string;
  address: string;
  lastDonationDate: string; // YYYY-MM-DD or ''
  emergencyContact: string;
  notes: string;
  isDemoData: boolean;
  createdAt: string; // ISO
}

export interface Donation {
  id: string;
  donorId: string;
  donorName: string;
  bloodGroup: BloodGroup;
  units: number;
  donationDate: string; // YYYY-MM-DD
  center: string;
  notes: string;
  isDemoData: boolean;
  createdAt: string; // ISO
}

export interface BloodStock {
  id: string;
  bloodGroup: BloodGroup;
  unitsAvailable: number;
  totalDonated: number;
  totalIssued: number;
  lastUpdated: string; // ISO
}

export interface BloodRequest {
  id: string;
  patientName: string;
  patientAge: number;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  hospital: string;
  attendantName: string;
  attendantMobile: string;
  urgency: RequestUrgency;
  requestDate: string; // YYYY-MM-DD
  requiredDate: string; // YYYY-MM-DD
  status: RequestStatus;
  notes: string;
  issuedUnits?: number;
  isDemoData: boolean;
  createdAt: string; // ISO
}

export interface StockTransaction {
  id: string;
  bloodGroup: BloodGroup;
  type: StockTransactionType;
  units: number; // positive delta magnitude
  previousUnits: number;
  newUnits: number;
  referenceId: string;
  date: string; // ISO
  notes: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  read: boolean;
  createdAt: string; // ISO
  targetTab?: NavTab;
}

export interface AppSettings {
  theme: ThemeMode;
  lowStockThreshold: number;
  criticalStockThreshold: number;
  notificationsEnabled: boolean;
  adminDisplayName: string;
  adminRole: string;
  centerName: string;
  centerAddress: string;
  centerPhone: string;
}

export interface BloodBankDatabase {
  donors: Donor[];
  donations: Donation[];
  stock: BloodStock[];
  requests: BloodRequest[];
  transactions: StockTransaction[];
  notifications: AppNotification[];
  settings: AppSettings;
}

export interface AuthSession {
  username: string;
  displayName: string;
  role: string;
  loggedInAt: string;
  remembered: boolean;
}
