# Yard Loop V13 — Integration Plumbing Patch

Based on: Yard_Loop_V12_PrivateBlob_SaveCloudFix.zip
Date: May 31, 2026

## Scope
This patch responds to the Integration Readiness Assessment. It keeps the credential strategy from V11/V12: real API keys and secrets belong in Vercel Environment Variables, not CRM browser storage or public blobs.

## Added
- Jobber OAuth/GraphQL route foundation:
  - `/api/jobber/connect`
  - `/api/jobber/callback`
  - `/api/jobber/status`
  - `/api/jobber/test`
  - `/api/jobber/sync-lead`
- Server-side private token storage helper for OAuth tokens.
- Stripe checkout route foundation:
  - `/api/stripe/checkout`
- Stripe webhook route foundation with signature verification:
  - `/api/stripe/webhook`
- Google Analytics GA4 script loading from `NEXT_PUBLIC_GA_MEASUREMENT_ID`.
- Google Tag Manager script loading from `NEXT_PUBLIC_GTM_ID`.
- Google Maps embed component using `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.
- Twilio admin-only SMS route with explicit consent requirement:
  - `/api/twilio/send`
- QuickBooks status scaffold:
  - `/api/quickbooks/status`
- Expanded `/api/integration-status` to report route readiness without exposing secret values.
- Updated `.env.example` references.

## Security Rules Preserved
- Secrets are not stored in localStorage.
- Secrets are not saved into CRM browser data.
- Secrets are not returned by integration status endpoints.
- Admin-only integration routes require `x-admin-password`.
- Stripe webhook signature is verified.
- OAuth tokens are stored server-side in private Blob storage when Jobber OAuth callback succeeds.

## Still Requires Real Account Setup / Testing
- Jobber field mapping may need adjustment after testing with your specific Jobber app scopes/account.
- Stripe must be tested with Stripe test keys before live keys.
- Twilio should remain disabled until customer SMS consent language and business phone setup are complete.
- QuickBooks remains future scope after Jobber and Stripe are stable.

## Build Check
`npm run build` compiled successfully. The command later exceeded the tool timeout during final output collection, but Next.js reported successful compile and generated route output.
