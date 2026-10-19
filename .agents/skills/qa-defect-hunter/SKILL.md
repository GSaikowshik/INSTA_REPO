---
name: qa-defect-hunter
description: Comprehensive QA and code auditor for identifying runtime bugs, state desynchronization, theme breakage, and unhandled promises across InstaRepo.
---

# QA Defect Hunter

The **QA Defect Hunter** is a dedicated auditing skill for systematically analyzing the InstaRepo codebase for:
1. **Theme Desynchronization**: Unadapted light-mode-only classes (`bg-white`, `text-slate-900`, `border-gray-200`) causing invisible text or harsh contrast breaks in dark mode, and dark-mode-only classes causing illegibility in light mode.
2. **State & Network Bugs**: Hanging asynchronous calls, improper `useEffect` dependency arrays, uncaught API errors, and infinite re-render cascades.
3. **Typography Scale Violations**: Text that is either microscopic (`text-[10px]`) or clunky/oversized, throwing off the sleek developer aesthetic.
4. **Loading & Feedback Gaps**: Long AI operations (e.g. Gemini resume parsing) missing multi-stage progress indicators.

## Audit Workflow
1. Scan page routes and layout shells.
2. Verify dual dark/light theme tokens on every card, modal, button, and input.
3. Test edge cases in state hooks and network interceptors.
4. Generate structured defect reports with severity ratings and exact code fixes.

