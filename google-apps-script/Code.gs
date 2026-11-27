/**
 * Ship Mantras — Google Apps Script Web App Backend
 * Receives form submissions via POST and appends them to the active Google Sheet.
 * Optionally sends an email notification to the team.
 */

const SHEET_NAME = 'Leads';
const NOTIFY_EMAIL = ''; // Optional: e.g. 'dispatch@shipmantras.com'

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
        'Phone',
        'Email',
        'Business Name',
        'Pickup City / Pincode',
        'Delivery City / Pincode',
        'Service / Parcel Type',
        'Approx. Weight',
        'Preferred Pickup Date',
        'Request Type',
        'Message'
      ]);
      sheet.getRange(1, 1, 1, 12).setFontWeight('bold');
    }

    const p = e.parameter || {};

    const row = [
      p.submittedAt || new Date().toISOString(),
      p.fullName || '',
      p.phone || '',
      p.email || '',
      p.businessName || '',
      p.pickupLocation || '',
      p.deliveryLocation || '',
      p.parcelType || '',
      p.parcelWeight || '',
      p.deliveryDate || '',
      p.inquiryType || '',
      p.message || ''
    ];

    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: `New Ship Mantras Lead: ${p.fullName || 'Customer'} (${p.inquiryType || 'Quote'})`,
        body: [
          `Name: ${p.fullName || '-'}`,
          `Phone: ${p.phone || '-'}`,
          `Email: ${p.email || '-'}`,
          `Business: ${p.businessName || '-'}`,
          `Pickup: ${p.pickupLocation || '-'}`,
          `Delivery: ${p.deliveryLocation || '-'}`,
          `Service: ${p.parcelType || '-'}`,
          `Weight: ${p.parcelWeight || '-'}`,
          `Preferred Date: ${p.deliveryDate || '-'}`,
          `Request Type: ${p.inquiryType || '-'}`,
          `Message: ${p.message || '-'}`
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
