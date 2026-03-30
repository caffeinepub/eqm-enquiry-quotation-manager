# EQM - Enquiry Quotation Manager

## Current State
Fully functional EQM app with:
- Dark sidebar nav (Dashboard, Enquiries, Print Formats, Login, Profile)
- Dashboard with 6 stat cards (Total, Pending, Sent, Approved, Rejected, Follow-up), bar chart, recent enquiries list
- Enquiries page: 22-column table with frozen E-No. and Company Name columns, horizontal scroll, search input, status filter dropdown, color-coded rows, action buttons (Edit, Delete, Print, Audit trail clock icon)
- EnquiryModal: large modal form for Add/Edit with all 22 fields; Edit requires mandatory Remarks field
- Audit trail: dialog opened via clock icon, shows edit history with username, timestamp, changed fields list
- PrintDialog: scope selector (row/date/all), quick format chips, column checklist, Download CSV + Print Table buttons
- PrintFormats page: card grid of saved column presets; create/edit/delete
- Status badges: color-coded (Pending=amber, Sent=blue, Approved=green, Rejected=red, Follow-up=orange)
- Periodic toast pop-ups every 5 min listing Approved/Rejected companies
- Internet Identity login; anonymous users blocked from saving
- Profile management: display name for audit entries

## Requested Changes (Diff)

### Add
- Top header bar on desktop (not just mobile) with page title, breadcrumb, and user info/login button
- Subtle hover transitions and focus rings on interactive elements
- Loading skeleton states throughout
- Empty state illustrations/icons
- Smooth page transition animations
- Improved visual hierarchy via better spacing, font sizing, and section grouping in forms
- Column count badge on stat cards (e.g. % of total)
- Better responsive stacking for dashboard cards

### Modify
- Sidebar: slimmer, more modern styling; active state uses accent highlight not full bg; icons larger; collapsible with icon-only mode on desktop
- Dashboard: stat cards get colored icon backgrounds matching their status color; chart section gets a card with header; recent enquiries section is a proper table-like list
- Enquiries table: toolbar redesign — search with icon inside input, filter as segmented control or inline tabs, action buttons consolidated per row into a compact icon group with tooltips
- Status badges: pill shape, slightly larger, more contrast
- Modals: two-column grid layout for form fields on larger screens; section dividers with labels; sticky footer with action buttons; cleaner scroll area
- index.css: refresh color tokens to a cooler, more professional palette; improve sidebar dark style
- AppSidebar: add icon-only collapsed mode for desktop (hamburger toggles between full and icon)
- Mobile header: show current page icon + name

### Remove
- Nothing removed; all features retained

## Implementation Plan
1. Update index.css: new OKLCH color palette, improved CSS variables, animation utilities, font smoothing
2. Rewrite AppSidebar: collapsible icon+text / icon-only desktop modes, cleaner nav items, user/login section at bottom
3. Update App.tsx: persistent top header bar with page title, user info; updated layout with proper sidebar collapse
4. Rewrite Dashboard.tsx: redesigned stat cards with colored icon backgrounds, improved chart card, recent enquiries list
5. Update Enquiries.tsx: toolbar redesign, compact row actions with tooltips, refined table styling
6. Update EnquiryModal.tsx: 2-col grid layout, section headings, sticky footer
7. Update StatusBadge.tsx: refined pill styles
8. Keep all hooks, queries, print logic, and backend interactions unchanged
