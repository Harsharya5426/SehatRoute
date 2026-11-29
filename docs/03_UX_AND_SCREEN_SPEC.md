# 03 — UX and Screen Specification

## 1. Visual direction
Modern SaaS dashboard with a warm, trustworthy healthcare identity. Avoid generic hospital stock-photo overload.

### Design tokens
- Primary: deep teal `#0F766E`
- Accent: mint `#DDF5EE`
- Highlight: saffron `#F59E0B`
- Background: `#F7FAF9`
- Surface: `#FFFFFF`
- Text: `#172B2A`
- Muted text: `#64748B`
- Danger: `#DC2626`
- Border: `#E2E8F0`
- Radius: 12–16px
- Typography: Inter or system sans-serif.
- Use consistent 8px spacing rhythm, clear typography hierarchy and restrained shadows.

## 2. Shared shell
- Desktop: left navigation rail, top bar, main content.
- Mobile: compact top bar and bottom navigation.
- Header: SehatRoute logo, language selector, role/account menu.
- Persistent demo-data disclosure banner: “Demo environment — facility and availability information is simulated.”
- Show loading skeletons, empty states and clear API error states.

## 3. Public landing / patient search
Hero:
- Headline: “Know before you go.”
- Supporting line: “Check reported healthcare service availability before planning your journey.”
- Search input placeholder: “Search tests, medicines, doctors or services”
- Location selector: state and city.
- Primary CTA: “Find services”
- Secondary CTA: “How confidence works”
- Below: 3-step workflow and trust/limitations explanation.

## 4. Patient dashboard
Widgets:
- Search bar.
- Recent searches.
- Saved journey plans.
- Suggested service categories: Diagnostics, Specialists, Medicines, General care.
- Simple impact metric cards only if derived from seeded demo events; label them as demo insights.

## 5. Search results
Each facility card must show:
- Facility name and facility type.
- Service match.
- Reported status.
- Confidence score (0–100) and plain-language label.
- Last updated timestamp.
- Source: provider-confirmed / facility-reported / demo seed.
- Approximate distance only if coordinates and calculation exist.
- CTA: View details.
- Secondary CTA: Add to journey.

Filters:
- State/city.
- Facility type.
- Reported status.
- Minimum confidence.
- Sort: Recommended, nearest (only if distance is real), recently updated.

Do not use green to imply guaranteed availability. Use textual labels and accessible icons.

## 6. Facility detail
- Facility overview and location.
- Services list.
- Availability evidence timeline.
- Last report, source and confirmation state.
- “Call to confirm before travelling” prominent reminder; phone number is demo-only if synthetic.
- Alternative facilities.
- Journey checklist CTA.

## 7. Journey planner
- Selected facility and service.
- Checklist: confirm service by phone, confirm date/time, ask about preparation, carry referral/prescription if applicable, confirm transport.
- Notes field with no sensitive health details.
- Save plan.
- Plan status: Draft / Ready to confirm / Completed.
- Never imply a booking has been made.

## 8. Provider workspace
- Facility selector restricted to assigned facility.
- Service table with latest status and last update.
- Update availability modal:
  - Service.
  - Status: Available / Limited / Unavailable / Unknown.
  - Quantity band optional: Low / Medium / High / Not applicable.
  - Valid until.
  - Note.
  - Confirmation checkbox.
- Save update.
- Update history.

## 9. Admin dashboard
KPI cards:
- Facilities in demo dataset.
- Active service listings.
- Fresh reports.
- Stale reports.
- Unverified reports.
Charts/tables:
- Search requests by service.
- Searches with no suitable match by state/service.
- Stale reports by facility.
- Data freshness distribution.
Admin actions:
- Review report.
- Mark record as stale/needs confirmation.
- View synthetic dataset provenance.

## 10. Referral Relay
- Create referral record with synthetic patient alias, referring facility, destination facility, service category, referral note and status.
- Upload only sample/non-sensitive files to private S3.
- Status: Created / Sent / Received / Closed.
- Show an explicit banner: “Demo referral workflow. Not connected to a medical records system.”

## 11. Multilingual support
- Build a translation dictionary with English and Hindi complete for core navigation and task flow.
- Add language-pack structure for regional languages, but do not machine-translate clinical content at runtime.
- Persist selected language locally.
- Use language-appropriate fonts and avoid text overflow.
- Provide a language selector on all major screens.

## 12. Accessibility and responsive behavior
- Minimum 44px touch targets.
- Visible focus states.
- Semantic headings and labels.
- Do not communicate status by color alone.
- Mobile search and cards must not require horizontal scrolling.
- Tables convert to stacked cards on narrow screens.
