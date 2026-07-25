# Project: Campus Mental Wellness Platform (Tech Ninjas — Yi Future 6.0)

## Context
Build the MVP of a mental health support platform for Indian college students (ages 18–25). The core design principle: most students should be served by anonymous peer support, not professionals — India has roughly 1 psychiatrist per 150,000 people, so the system must work despite that shortage, not around it. Stigma is the primary adoption barrier, so anonymity must be architectural (built into the database structure), not just a policy promise.

Do NOT build a generic AI chatbot or mood-tracker clone. This is a tiered triage-and-routing system: Green (self-help) → Amber (peer/senior mentor) → Red (immediate professional escalation).

## Platform
- Mobile app (primary, student-facing): React Native or Flutter — your call, pick whichever has better library support for real-time chat.
- Web app (secondary, listener/admin-facing): React (Next.js) frontend.
- Backend: Node.js/Express (or Django if you prefer stronger built-in admin tooling) + PostgreSQL.
- Real-time chat: Socket.io.

## Critical architectural constraint (build this first, get it right)
User identity (college email, verification data) and user content (check-ins, chat messages, tier history) must be stored in **separate tables/schemas with no direct foreign key linking them to a real name or email**. Use a generated anonymous ID as the only linking key between auth and content. This must hold even in the event of a full database dump — no join should reveal "which real person said what." Treat this as the top priority of the entire build; every other module depends on this being right from day one.

## Core modules to build, in this order

### 1. Auth & Identity (mobile)
- College email verification (confirms eligibility only)
- Auto-generate anonymous ID + avatar on successful verification
- Gender-matching preference field: male / female / prefer-not-to-say (self-reported, stored only on the anonymous profile, never linked to verification data)
- Anonymous-safe account recovery (re-verify via email, no identity-linked security questions)

### 2. Check-in system (mobile)
- Short recurring wellbeing questionnaire (4–5 questions, PHQ-4/GAD-2 style, weekly or on-demand)
- Store scored responses against the anonymous ID
- Private trend view for the student (their own history only)
- Context tags: year, department, hostel/day-scholar (for later personalization — not identity-linking)
- "Exam Stress Mode" toggle: date-based flag that increases check-in frequency and surfaces relevant resources during a configurable exam window

### 3. Triage engine (backend, platform-agnostic)
- Rules-based scoring (NOT ML/black-box) from check-in answers → Green / Amber / Red tier
- Keyword/pattern flagging system that scans chat messages in real time for red-flag language (self-harm intent, hopelessness, explicit plans) — deliberately biased toward over-flagging (false positives acceptable, false negatives are not)
- Tier can update dynamically mid-conversation, not just at check-in time
- Expose tier + flag reasoning via an internal API other modules can call

### 4. Peer chat (mobile, student-facing + web, listener-facing)
- Anonymous 1:1 matching between student and available trained peer listener
- Matching logic: prefer same self-reported gender → after a configurable wait (e.g. 2–3 min) fall back to any available listener → if none available, route to self-help resources with a queued callback
- Real-time chat via Socket.io
- Session end + optional feedback prompt
- Peer listener web console: incoming request queue, session history, manual escalation-flag button, certification status field, weekly session cap (to prevent listener burnout)
- Lightweight mobile notification for listeners (accept/decline a request) that hands off into the same chat UI

### 5. Escalation flow
- Amber: in-app prompt suggesting a senior trained volunteer or campus counsellor
- Red: immediate automated alert to an on-call teletherapist pool (mock this with a webhook/notification stub for now — e.g. logs a "would alert via Twilio/WhatsApp" event); student sees a "connecting you now" screen, not a queue
- Professional-facing web intake screen: sees only the tier flag and session context needed to help — no full chat history unless the student consents

### 6. Self-help resource library (mobile)
- Static content library: guided breathing exercises, CBT-style worksheets, articles
- Tagged by context (e.g. placement stress, homesickness, exam anxiety) using the context tags from check-in

### 7. Institutional dashboard (web only)
- Aggregate-only charts: check-in volume over time, tier distribution, department-level anonymized trend, exam-week spikes
- Hard rule: no individual-level data should be queryable at any zoom level — enforce this at the query layer, not just the UI

### 8. Post-crisis follow-up
- After a Red-tier resolution, schedule automatic follow-up check-in prompts for the student (mobile)
- Web: professional/mentor who handled the escalation can see follow-up completion status only (not content)

## Explicit exclusions (do not build these, even if it seems helpful)
- No AI chatbot posing as a therapist or counsellor
- No gamification/rewards tied to check-in completion or honesty (it would corrupt triage data — streaks on non-data-affecting actions like using self-help resources are fine if you want them)
- No diagnostic claims or "AI predicts your risk" framing — the triage system is a rules-based routing tool, not a clinical instrument, and should be described that way in any UI copy

## Deliverable for this first pass
Scaffold the project structure (mobile app, web app, backend, database schema) with modules 1–3 fully functional end-to-end: a student can verify, get an anonymous ID, complete a check-in, and see it scored into a tier — with the identity/content separation correctly enforced in the schema. Stub out modules 4–8 as empty routes/screens so the structure is visible, but don't implement their logic yet. Ask me before making any technology substitutions to the stack above.
