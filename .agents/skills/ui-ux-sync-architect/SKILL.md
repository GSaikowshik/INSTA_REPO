---
name: ui-ux-sync-architect
description: Specialist agent for synchronizing, unifying, and harmonizing the UI and UX design language across the landing page and all internal product workspace sections (dashboard overview, resume builder, portfolio generator, cover letter writer, ATS score evaluator, profile, settings, support, and auth).
---

# UI/UX Sync Architect Skill

## Purpose & Scope
This skill provides comprehensive instructions for auditing, standardizing, and unifying the visual design system and user experience across InstaRepo's landing page and its entire internal workspace.

## Core Design System Guidelines (Linear / Vercel Developer Aesthetic)

### 1. Palette & Surfaces
- **Canvas Background**: Deep obsidian `#09090b` or dark zinc (`bg-zinc-950`).
- **Surface Elevation**:
  - Base cards: `bg-zinc-900/40 border border-zinc-800/80 hover:border-zinc-700/80`.
  - Floating panels / Modals: `bg-zinc-950/90 backdrop-blur-2xl border border-zinc-700/60 shadow-2xl`.
  - Accent / Metric chips: `bg-zinc-900 border border-zinc-800 text-zinc-300 font-mono text-xs`.
- **Status Accents**:
  - Emerald (`text-emerald-400`, `bg-emerald-500/10`, `border-emerald-500/20`): ATS pass, live deployment, success.
  - Indigo / Violet (`text-indigo-400`, `bg-indigo-500/10`, `border-indigo-500/20`): Primary actions, AI generation, tech tags.
  - Amber (`text-amber-400`, `bg-amber-500/10`, `border-amber-500/20`): Keyword warnings, pending drafts.
  - Rose (`text-rose-400`, `bg-rose-500/10`, `border-rose-500/20`): Critical errors, destructive actions.

### 2. Typography & Hierarchy
- **Font Stack**: Clean system sans (Inter / Geist inspired) with monospace accents (`font-mono`).
- **Scale**:
  - Page Titles: `text-2xl font-bold tracking-tight text-white`.
  - Section Headers: `text-sm font-semibold text-zinc-200 tracking-tight`.
  - Body Text: `text-xs text-zinc-400 leading-relaxed`.
  - Microcopy & Tags: `text-[11px] font-mono text-zinc-500`.

### 3. Interactive Elements & Controls
- **Buttons**:
  - Primary: `rounded-full bg-white text-zinc-950 px-4 py-2 font-semibold text-xs hover:bg-zinc-200 shadow-md transition-all hover:scale-[1.01]`.
  - Secondary: `rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 px-4 py-2 text-xs font-medium transition-all`.
  - Ghost: `text-zinc-400 hover:text-white px-3 py-1.5 rounded-full hover:bg-zinc-800/80 transition-colors`.
- **Inputs & Textareas**:
  - `bg-zinc-900/60 border border-zinc-800 rounded-lg px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all`.

### 4. Brand & Logo Consistency
- **Logo Mark**: Use the official original logo from `/favicon.png` with standard dimensions:
  - Topbars / Headers: `w-6 h-6` or `w-7 h-7 object-contain rounded-md`.
  - Footers / Splash screens: `w-8 h-8` or `w-10 h-10`.
  - Always pair with `InstaRepo` in `font-bold tracking-tight text-white` or `text-zinc-100`.

### 5. Transition & Layout Rules
- Avoid jarring light/dark switches between routes.
- Ensure the sidebar navigation in `InstaRepoDashboardLayout.jsx` mirrors the refined obsidian palette and rounded active pill styles.
- Preserve all existing business logic, API integrations, and form validation during restyling.

