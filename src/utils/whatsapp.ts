import type { BloodRequest, Donor } from '../types/bloodBank';
import { formatDisplayDate, normalizeIndianMobile } from './format';

export type WhatsAppTemplateId =
  | 'donor_registration'
  | 'donation_reminder'
  | 'blood_request'
  | 'emergency_request';

export interface WhatsAppPayload {
  phone: string;
  recipientName: string;
  defaultTemplate: WhatsAppTemplateId;
  donor?: Donor;
  request?: BloodRequest;
}

export function buildWhatsAppMessage(
  template: WhatsAppTemplateId,
  payload: { donor?: Donor; request?: BloodRequest },
): string {
  const donor = payload.donor;
  const req = payload.request;

  switch (template) {
    case 'donor_registration':
      return [
        `Hello ${donor?.name ?? '{DONOR_NAME}'},`,
        '',
        'Your donor registration has been successfully recorded in the Kabir Chaura Blood Bank Management System.',
        '',
        `Blood Group: ${donor?.bloodGroup ?? '{BLOOD_GROUP}'}`,
        '',
        'Thank you for supporting blood donation.',
      ].join('\n');

    case 'donation_reminder':
      return [
        `Hello ${donor?.name ?? '{DONOR_NAME}'},`,
        '',
        'This is a reminder regarding your blood donation record.',
        '',
        'Last Donation Date:',
        formatDisplayDate(donor?.lastDonationDate),
        '',
        'Please contact the blood bank for further information.',
        '',
        'Thank you.',
      ].join('\n');

    case 'blood_request':
      return [
        `Hello ${req?.attendantName ?? '{ATTENDANT_NAME}'},`,
        '',
        'Blood request details:',
        '',
        'Patient:',
        req?.patientName ?? '{PATIENT_NAME}',
        '',
        `Blood Group: ${req?.bloodGroup ?? '{BLOOD_GROUP}'}`,
        '',
        `Required Units: ${req?.unitsRequired ?? '{UNITS}'}`,
        '',
        'Hospital:',
        req?.hospital ?? '{HOSPITAL}',
        '',
        `Urgency: ${req?.urgency ?? '{URGENCY}'}`,
        '',
        `Request Status: ${req?.status ?? '{STATUS}'}`,
        '',
        'Please contact the blood bank for confirmation.',
      ].join('\n');

    case 'emergency_request':
      return [
        'EMERGENCY BLOOD REQUEST',
        '',
        'Patient:',
        req?.patientName ?? '{PATIENT_NAME}',
        '',
        `Blood Group: ${req?.bloodGroup ?? '{BLOOD_GROUP}'}`,
        '',
        `Required Units: ${req?.unitsRequired ?? '{UNITS}'}`,
        '',
        'Hospital:',
        req?.hospital ?? '{HOSPITAL}',
        '',
        'Please contact the blood bank immediately for confirmation.',
      ].join('\n');
  }
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const local = normalizeIndianMobile(phone);
  const fullNumber = local.length === 10 ? `91${local}` : phone.replace(/\D/g, '');
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string): string {
  const local = normalizeIndianMobile(phone);
  const clean = local.length === 10 ? `+91${local}` : phone.replace(/[^\d+]/g, '');
  return `tel:${clean}`;
}

export const WHATSAPP_TEMPLATE_LABELS: Record<WhatsAppTemplateId, string> = {
  donor_registration: 'Donor Registration',
  donation_reminder: 'Donation Reminder',
  blood_request: 'Blood Request',
  emergency_request: 'Emergency Request',
};
