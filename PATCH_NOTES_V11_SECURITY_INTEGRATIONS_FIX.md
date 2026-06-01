# Yard Loop V11 Security + Integrations Fix

Backend-only patch based on V10 audit findings.

## Fixed
- Removed real credential entry fields from the CRM Integration Setup page.
- Replaced integration forms with a Vercel Environment Variable checklist.
- Added `/api/integration-status`, protected by `x-admin-password`, to check whether required environment variables are configured without exposing values.
- Added client-side sanitizing so known secret fields are not saved to localStorage or synced to Vercel Blob.
- Added server-side sanitizing in `/api/rep-data` so if old/legacy secret fields are posted, they are stripped before writing CRM data.
- Locked `/api/health` behind the admin password and stopped returning raw notification email addresses.

## Important
- Jobber, Stripe, Google, Twilio, and QuickBooks are still setup-ready placeholders unless separate real API/OAuth routes are implemented.
- Real credentials must be entered in Vercel Project Settings → Environment Variables only.
- Public website pages were not intentionally modified.

## Still recommended before launch
- Replace default owner PINs.
- Upgrade PIN storage to hashed server-side auth.
- Keep testing all patches on a separate Vercel project before touching production.
