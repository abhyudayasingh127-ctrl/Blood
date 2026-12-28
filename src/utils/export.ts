import type { BloodBankDatabase } from '../types/bloodBank';
import { formatDisplayDate, getStockStatus, todayISO } from './format';

function escapeCsvCell(val: string | number | boolean | undefined): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerCsvDownload(filename: string, rows: Array<Array<string | number | undefined>>): void {
  const csv = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportFullReportCsv(db: BloodBankDatabase): void {
  const { lowStockThreshold, criticalStockThreshold } = db.settings;
  const rows: Array<Array<string | number | undefined>> = [
    ['Kabir Chaura Blood Bank — Summary Report'],
    ['Report Date', formatDisplayDate(todayISO())],
    ['Note', 'Student / Demo Project Data — Not an official authorized blood bank record'],
    [],
    ['BLOOD STOCK SUMMARY'],
    ['Blood Group', 'Available Units', 'Total Donated', 'Total Issued', 'Status', 'Last Updated'],
    ...db.stock.map((s) => [
      s.bloodGroup,
      s.unitsAvailable,
      s.totalDonated,
      s.totalIssued,
      getStockStatus(s.unitsAvailable, lowStockThreshold, criticalStockThreshold),
      formatDisplayDate(s.lastUpdated),
    ]),
    [],
    ['DONOR SUMMARY'],
    ['ID', 'Name', 'Age', 'Gender', 'Blood Group', 'Mobile (Demo)', 'Last Donation', 'Address', 'Data Label'],
    ...db.donors.map((d) => [
      d.id,
      d.name,
      d.age,
      d.gender,
      d.bloodGroup,
      d.mobile,
      formatDisplayDate(d.lastDonationDate),
      d.address,
      d.isDemoData ? 'DEMO DATA' : 'USER RECORD',
    ]),
    [],
    ['REQUEST SUMMARY'],
    ['Request ID', 'Patient Name', 'Age', 'Blood Group', 'Units', 'Hospital', 'Attendant', 'Mobile', 'Urgency', 'Status', 'Request Date', 'Required Date'],
    ...db.requests.map((r) => [
      r.id,
      r.patientName,
      r.patientAge,
      r.bloodGroup,
      r.unitsRequired,
      r.hospital,
      r.attendantName,
      r.attendantMobile,
      r.urgency,
      r.status,
      formatDisplayDate(r.requestDate),
      formatDisplayDate(r.requiredDate),
    ]),
  ];

  triggerCsvDownload(`Kabir_Chaura_Blood_Bank_Report_${todayISO()}.csv`, rows);
}

export function exportDonorsCsv(db: BloodBankDatabase): void {
  const rows: Array<Array<string | number | undefined>> = [
    ['Donor ID', 'Full Name', 'Age', 'Gender', 'Blood Group', 'Mobile', 'Email', 'Address', 'Last Donation Date', 'Emergency Contact', 'Notes', 'Label'],
    ...db.donors.map((d) => [
      d.id,
      d.name,
      d.age,
      d.gender,
      d.bloodGroup,
      d.mobile,
      d.email ?? '',
      d.address,
      d.lastDonationDate,
      d.emergencyContact,
      d.notes,
      d.isDemoData ? 'DEMO DATA' : 'USER RECORD',
    ]),
  ];
  triggerCsvDownload(`KCBB_Donors_${todayISO()}.csv`, rows);
}

export function exportStockCsv(db: BloodBankDatabase): void {
  const { lowStockThreshold, criticalStockThreshold } = db.settings;
  const rows: Array<Array<string | number | undefined>> = [
    ['Blood Group', 'Available Units', 'Total Donated', 'Total Issued', 'Status', 'Last Updated'],
    ...db.stock.map((s) => [
      s.bloodGroup,
      s.unitsAvailable,
      s.totalDonated,
      s.totalIssued,
      getStockStatus(s.unitsAvailable, lowStockThreshold, criticalStockThreshold),
      s.lastUpdated,
    ]),
  ];
  triggerCsvDownload(`KCBB_Stock_${todayISO()}.csv`, rows);
}

export function exportRequestsCsv(db: BloodBankDatabase): void {
  const rows: Array<Array<string | number | undefined>> = [
    ['Request ID', 'Patient Name', 'Age', 'Blood Group', 'Required Units', 'Hospital', 'Attendant', 'Attendant Mobile', 'Urgency', 'Request Date', 'Required Date', 'Status', 'Notes'],
    ...db.requests.map((r) => [
      r.id,
      r.patientName,
      r.patientAge,
      r.bloodGroup,
      r.unitsRequired,
      r.hospital,
      r.attendantName,
      r.attendantMobile,
      r.urgency,
      r.requestDate,
      r.requiredDate,
      r.status,
      r.notes,
    ]),
  ];
  triggerCsvDownload(`KCBB_Requests_${todayISO()}.csv`, rows);
}
