---
name: ui-ux-auditor
description: Comprehensive UI and UX auditor for scanning React and Tailwind CSS applications. Detects design inconsistencies, layout overflows, responsive breakage, accessibility (WCAG) violations, micro-interaction omissions, and generates structured design upgrade recommendations.
---

# UI/UX Auditor & Design System Specialist

Use this skill when auditing frontend user interfaces, reviewing designs, improving UX flows, checking accessibility, and fixing responsive layout defects.

## Core Audit Pillars

### 1. Responsive Layout & Viewport Resilience
- **Mobile First / Touch Targets**: Ensure all buttons, links, and form inputs meet the minimum 44x44px touch target on mobile viewports (`sm:` and smaller).
- **Flex & Grid Overflow**: Guard against unbounded flex/grid children causing horizontal layout blowout. Always ensure `min-w-0`, `truncate`, or `break-words` on long dynamic strings (URLs, emails, project titles).
- **Navigation Adapters**: Desktop headers must fold smoothly into accessible mobile drawers or bottom bars without obscuring screen content.

### 2. Visual Hierarchy, Spacing & Typography
- **8-Point Spacing Grid**: Adhere strictly to Tailwind 4-unit spacing rhythm (`p-2` (8px), `p-4` (16px), `p-6` (24px), `gap-3` (12px), `gap-6` (24px)).
- **Contrast Ratios**: Check contrast against WCAG 2.1 AA standards (minimum 4.5:1 for normal text, 3:1 for large headings and active icons). Avoid low-contrast text like `text-slate-300` on white backgrounds.
- **Visual Weight**: Primary actions must stand out (high contrast `bg-slate-900` or `bg-blue-600`), secondary actions must have subtle borders (`border-slate-300 hover:bg-slate-50`), and destructive actions must use cautionary hues (`text-rose-600 bg-rose-50`).

### 3. Interactive States & Micro-interactions
- **State Completeness**: Every interactive element must define all states:
  - Default
  - `:hover`
  - `:active`
  - `:focus-visible` (with clear outline/ring for keyboard navigation)
  - `:disabled` (opacity reduction + `cursor-not-allowed`)
- **Action Feedback**: Every async mutation or button click must display inline loading indicators (`<Loader2 className="animate-spin" />`) and disable duplicate submissions.
- **Transitions**: Apply `transition-colors duration-150` or `transition-all` to prevent abrupt color jumps.

### 4. Accessibility (a11y) & Usability
- **ARIA & Semantics**: Use semantic HTML (`<nav>`, `<main>`, `<article>`, `<button type="button">`, `<form>`). Never use `<div onClick=...>` without `role="button"` and `tabIndex={0}`.
- **Form Labels**: Every input must have an associated `<label>` or explicit `aria-label`.
- **Screen Reader Announcements**: Dynamic updates and notifications should utilize `aria-live="polite"` or standard status containers.

### 5. Zero States & Graceful Degradation
- Provide helpful empty states with clear iconography and a 1-click CTA button (e.g. "No projects yet. Import your first repository!").
- Error messages must explain what went wrong and provide an actionable resolution step.

## Audit Workflow

1. **Scan Frontend Components**: Examine `frontend/src/pages/` and `frontend/src/components/`.
2. **Catalog Findings**: Group by severity (Critical, Major, Minor, Polish).
3. **Draft Remediation**: Provide exact Tailwind utility classes or component structure improvements.

