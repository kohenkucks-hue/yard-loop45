# Yard Loop V10 Backend Integration Credentials Patch

Scope: backend/CRM only. No public website layout, homepage, branding, public estimator layout, or customer-facing service pages were intentionally changed.

## Updated backend CRM integrations page
Expanded the existing Integration Setup page in `/rep` instead of creating a duplicate page.

Added complete credential sections for:

### Jobber CRM
- Enabled / ready to sync
- Environment
- Status
- Client ID
- Client Secret
- Redirect URL
- Authorization URL
- Access Token
- Refresh Token
- Webhook Secret
- Jobber Home URL
- Quote Request URL
- Client Hub URL
- Payment Method Request URL
- Last Tested
- Notes

### Payments / Stripe
- Provider
- Enabled
- Test Mode
- ACH Required
- Card Allowed
- Publishable Key
- Secret Key
- Webhook Signing Secret
- Monthly Price ID
- Success URL
- Cancel URL
- Last Tested
- Notes

### Google
- Enabled
- Google Maps API Key
- GA4 Measurement ID
- Google Tag Manager ID
- OAuth Client ID
- OAuth Client Secret
- Redirect URL
- Google Drive Folder ID
- Business Profile URL
- Google Review URL
- Last Tested
- Notes

### Email / Resend
- Enabled
- Provider
- From Email
- Owner Notification Email
- Reply-To Email
- Resend API Key
- Test Recipient
- Last Tested
- Notes

### SMS / Twilio
- Enabled
- Provider
- Account SID
- Auth Token
- From Number
- Owner Number
- Last Tested
- Notes

### QuickBooks
- Enabled
- Status
- Client ID
- Client Secret
- Redirect URL
- Company ID
- Access Token
- Refresh Token
- Last Tested
- Notes

## Data safety
- Existing saved integration settings are merged forward so older CRM data does not erase new fields.
- The existing `/rep` integrations page remains the single source of truth.
- No live sync or charging is activated by adding these fields.

## Build note
Next.js compile passed. Full build could not complete inside the sandbox because external Google Font optimization/network access stalled, but the code compiled successfully before page-data collection.
