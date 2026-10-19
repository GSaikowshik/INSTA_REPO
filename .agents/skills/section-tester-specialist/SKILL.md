---
name: section-tester-specialist
description: Specialist agent for isolating, testing, and evaluating each application section (Landing Page, Auth, Dashboard Overview, AI Resume Builder, Portfolio Generator, Cover Letter Writer, ATS Evaluator, Profile, Settings, Support) for UI fidelity, UX transitions, dark/light theme contrast, typography balance, and AI asynchronous processing states.
---

# Section Tester Specialist Skill

This skill defines the methodology for systematic, isolated, section-by-section testing of the InstaRepo web application.

## Core Evaluation Pillars

For each section under test:
1. **Theme Dual-State Verification**:
   - Light Mode: Text must have strong contrast (`text-zinc-900` or `text-zinc-800` on `bg-white` / `bg-zinc-50`). Borders must be crisp (`border-zinc-200`). Inputs must have clear boundaries and legible placeholders.
   - Dark Mode: Text must be sharp and bright (`text-zinc-100` or `text-zinc-200` on `dark:bg-[#0c0d0e]` / `dark:bg-zinc-900/60`).
   - No hardcoded single-mode text (e.g., `text-gray-900` without a dark counterpart, or `text-white` without a light counterpart).

2. **Typography Scale & Developer Aesthetic**:
   - Titles: Clean, punchy (e.g. `text-2xl` or `text-3xl font-bold tracking-tight`), avoiding cartoonish oversized text.
   - Body & Descriptions: Legible, crisp 13–15px (`text-sm text-zinc-600 dark:text-zinc-400`).
   - Meta & Badges: Compact, high-tech monospaced or semibold pills (`text-xs font-mono`).

3. **Asynchronous & AI Loading States**:
   - Every AI operation (Resume Parsing, AI Enhancement, Cover Letter Generation, Portfolio Extraction) must display rich multi-stage feedback.
   - Step progress indicators, glowing pulses, and reassuring status copy to eliminate user abandonment during latency.

4. **Interactive Integrity**:
   - Form controls, buttons, toggles, file dropzones, and modals must provide clear focus and hover states in both themes.

