# Ship Mantras — Landing Page

Responsive single-page landing website for **Ship Mantras** (*"Every Shipment, A Smarter Mantra"*), built with HTML5, CSS3, and Vanilla JavaScript, with a Google Sheets backend via Google Apps Script.

---

## 📁 Project Structure

```
ShipMantras/
├── index.html                  # Single-page landing site
├── css/
│   └── style.css               # Brand styles (#0B1F5B, #2463EB, #6A0DAD, #A78BFA)
├── js/
│   └── main.js                 # Navigation, animations, validation, Google Sheets POST
├── assets/
│   └── logo.jpg                # Ship Mantras logo
├── google-apps-script/
│   └── Code.gs                 # Google Apps Script backend for Google Sheets
└── README.md                   # Setup & deployment guide
```

---

## 🔗 Google Sheets Form Integration (5-Minute Setup)

1. **Create a Google Sheet:** Go to [sheets.google.com](https://sheets.google.com) and create a new spreadsheet (e.g., `Ship Mantras Leads`).
2. **Open Apps Script:** In the spreadsheet menu, click **Extensions → Apps Script**.
3. **Paste Backend Code:** Replace the default code in `Code.gs` with the contents of `google-apps-script/Code.gs`.
   - *(Optional)* Set `NOTIFY_EMAIL` in `Code.gs` to receive an email whenever a new lead submits the form.
4. **Deploy as Web App:**
   - Click **Deploy → New deployment**.
   - Select type: **Web app**.
   - Set **Execute as**: `Me`.
   - Set **Who has access**: `Anyone`.
   - Click **Deploy** and authorize permissions when prompted.
   - Copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).
5. **Connect Frontend:**
   - Open `js/main.js` and replace `'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL'` on line 8 with your copied Web app URL.

---

## ✏️ Customizing Client Details

Once your client answers the questionnaire, update these placeholders in `index.html`:

- **Service Areas (`#areas`):** Update the active and "Expanding Soon" city pills.
- **Stats Counter (`.stats-section`):** Update `data-target` values for Deliveries, Cities, Clients, and On-Time %.
- **Testimonials (`#testimonials`):** Replace with real customer quotes, names, and cities.
- **Contact Details (`#contact` & WhatsApp button):** Update the office address, phone number (`tel:` and `https://wa.me/...`), email (`mailto:`), and operating hours.
- **Social Links (`footer`):** Add actual Instagram, Facebook, LinkedIn, and X/Twitter URLs.

---

## 🚀 Deployment

You can host this static site for free on:
- **Netlify:** Drag and drop the `ShipMantras` folder at [app.netlify.com/drop](https://app.netlify.com/drop).
- **Vercel:** Run `npx vercel` inside the `ShipMantras` folder.
- **GitHub Pages:** Push to a GitHub repository and enable Pages in Settings.
