# Yard Loop Patch - Visible Estimator Calculator + Contractor Desktop Nav

Applied fixes:

1. Added a reachable **Estimator Calculator Screen** toggle in Admin > Page Toggles.
   - When ON, it forces `/estimate` to show the live pricing calculator.
   - It also turns the estimator page on, publishes it, and adds it to nav.

2. Added the same **Estimator Calculator Screen** control in Admin > Get My Plan / Pricing.
   - This makes it easy to find from either admin area.

3. Added a reachable **Contractor Page Desktop Navigation** toggle in Admin > Page Toggles.
   - When ON, it publishes `/contractor` and makes it show in desktop and mobile nav.

4. Fixed desktop navigation so the Contractor page is no longer cut off by the old six-link limit.

5. Fixed admin CMS loading so new default controls are merged into older saved Blob data instead of disappearing.

6. Added contractor page revalidation after admin saves.

7. Mobile Get My Plan button now respects the big plan button on/off control.

Build note:
- `next build` compiled successfully. Local build then timed out during static page generation in the sandbox after compile; the only warning was Google Fonts could not be downloaded locally, which is normal in the sandbox and not a code failure.
