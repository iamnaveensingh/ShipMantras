/**
 * Ship Mantras — Google Apps Script Web App Backend
 * Receives inquiry submissions via POST and appends them to the 'Leads' Google Sheet.
 * Optionally sends an email notification to the team.
 */

const SHEET_NAME = 'Leads';
const NOTIFY_EMAIL = ''; // Optional: e.g. 'support@shipmantras.com'

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', service: 'Ship Mantras Leads API' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);

    // Create sheet & headers automatically on first run
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        'Timestamp',
        'Full Name',
        'Mobile Number',
        'Email Address',
        'Company / Business Name',
        'Monthly Order Volume',
        'Pickup PIN Code',
        'Business Type / Industry',
        'Privacy Policy Accepted'
      ]);
      sheet.getRange(1, 1, 1, 9).setFontWeight('bold');
    }

    const p = e.parameter || {};

    const row = [
      p.submittedAt || new Date().toISOString(),
      p.fullName || '',
      p.mobileNumber || '',
      p.email || '',
      p.companyName || '',
      p.monthlyVolume || '',
      p.pickupPincode || '',
      p.businessType || '',
      p.privacyPolicy || ''
    ];

    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: `New Ship Mantras Lead: ${p.companyName || p.fullName || 'Customer'} (${p.monthlyVolume || 'Quote'})`,
        body: [
          `Full Name: ${p.fullName || '-'}`,
          `Mobile: ${p.mobileNumber || '-'}`,
          `Email: ${p.email || '-'}`,
          `Company / Business: ${p.companyName || '-'}`,
          `Monthly Order Volume: ${p.monthlyVolume || '-'}`,
          `Pickup PIN Code: ${p.pickupPincode || '-'}`,
          `Business Type: ${p.businessType || '-'}`,
          `Privacy Policy: ${p.privacyPolicy || '-'}`
        ].join('\n')
      });
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
