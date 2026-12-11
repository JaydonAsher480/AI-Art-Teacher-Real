# Project memory

## Product intent & audience

- App is "Atelier": an art-feedback studio where users upload artwork, receive AI critiques (styled as feedback from "the masters"), earn/spend tokens, and showcase work in a shared portfolio gallery.
- Backed by Supabase (database schema + seeded data); uploads and entries persist server-side.
- Now includes a Competitions feature: themed art challenges with descriptions, rules, token prizes, deadlines (live countdowns), entry submission from gallery artworks, and community voting.
- Audience inferred: hobbyist/creative artists seeking feedback, gamified via tokens and friendly competition.

## Brand personality & voice

- Warm, mentor-like, art-studio tone; playful flourishes (e.g., "Leading" crown on frontrunner, challenge names like "Tiny Worlds," "The Color of Emotion").

## Visual design & UX direction

- Top navigation tabs: Studio, Gallery, Competitions.
- Competitions UI: cards showing theme, description, rules, token prize, live countdown, entry count; entries grid with skill-level badges, token score, artist note, and Vote buttons.
- Entry flow is a modal/form: pick artwork from gallery, add title + optional artist name/note.
- Closed competitions render as a "Past challenges" list at the bottom of the view.
- Component styling intentionally matches the existing Gallery component's look.
- Lucide React used for icons; Tailwind for styling.

## Decisions, constraints & rationale

- Competitions and entries stored in Supabase; migration created and themed competitions seeded with fixed IDs for stable references.
- Voting is once per entry per browser, tracked in localStorage — a lightweight anti-spam measure (client-side only, not enforceable server-side).
- Entries must be selected from the user's existing gallery artworks (no direct upload into competitions).
- Stack per `.bolt/prompt`: Vite + React, Tailwind, lucide-react, `@/` path alias; no extra UI packages installed.
- Verification workflow in use: run build (Vite) plus `tsc` typecheck, since Vite doesn't type-check; also verify seeded data landed in Supabase.
- Database skill/workflow followed before writing schema (Supabase migrations require it).

## Open questions & assumptions

- Voting is client-tracked only; server-side dedup/auth-gated voting is unaddressed.
- No authentication concept confirmed yet — identity for entries (artist name/note) is self-reported.
- No automated prize distribution or winner-selection logic for closed competitions.
- Competition deadlines/expiry handling assumed to be computed client-side from stored end dates; server-side enforcement of entry cutoffs not confirmed.