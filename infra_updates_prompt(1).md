# Plan Prompt — Infrastructure Updates Before Continuing Feature Modules

Before continuing with Module 4/5 refinement or Prompt 4 (Self-Help Resources), make the following infrastructure changes. Enter plan mode first, show me the plan, then implement once approved.

## 1. Fix settings.gradle.kts bug
Line 9 currently uses `dependencyResolution` — this is wrong. The correct Gradle Kotlin DSL block name is `dependencyResolutionManagement`. Fix this and scan the rest of the Gradle files (build.gradle.kts, settings.gradle.kts) for any other similarly misnamed blocks or deprecated syntax that could cause silent failures.

## 2. Replace MailDev with ZeptoMail (Zoho) entirely
Remove the MailDev/local-SMTP path from `email.service.ts` and use ZeptoMail as the sole email provider, for both local testing and the pilot.

- Use ZeptoMail's SMTP relay (works directly with the existing `nodemailer` setup — just new host/port/auth) or their HTTP API, whichever is simpler given the current code.
- Required env vars: `ZEPTOMAIL_API_KEY` (or SMTP username/password if using the SMTP relay path — ZeptoMail supports both), `ZEPTOMAIL_FROM_EMAIL` (the verified sender address).
- Remove `SMTP_HOST`/`SMTP_PORT` and any MailDev-specific logic from `email.service.ts` and `.env.example`.
- Document in `.env.example` that these are required, with a comment noting they come from the Zoho ZeptoMail console (free tier, requires signup at zoho.com/zeptomail) and that a sender domain/email must be verified there before sending will work.
- Do not hardcode any API key — env var only, and keep real keys out of version control if `.gitignore` exists.
- Confirm error handling: if ZeptoMail's API call fails (e.g. invalid key, unverified sender), the OTP request endpoint should return a clear error rather than silently pretending the email sent.

## 3. Add Firebase Cloud Messaging (FCM) for push notifications
This is a new capability, needed for two existing modules that currently rely on the app being open:
- Module 4 (Peer Chat): notify a peer listener when a new chat request comes in, even if the app is backgrounded.
- Module 8 (Post-Crisis Follow-Up): notify a student when a scheduled follow-up check-in is due.

Build:
- Backend: integrate the Firebase Admin SDK (free), add an endpoint or internal function to send a push notification given an anonymous_id and a notification payload (title/body only — no sensitive content in the notification payload itself, since notifications can appear on a lock screen; e.g. "You have a new check-in reminder" not "Your Red-tier follow-up is due").
- Add a `fcm_token` column to `anonymous_profiles` (or a separate table if you prefer) to store each device's registration token, keyed only to the anonymous_id — same identity/content separation rule applies here, no linking to `identities`.
- Android: integrate Firebase Cloud Messaging SDK, register for a token on app startup, send it to the backend to store, and handle incoming notifications (tap → navigate to the relevant screen, e.g. tapping a chat request notification opens ChatScreen for that session).
- This requires a free Firebase project — I will create the Firebase project and provide the config file (`google-services.json`) separately; use a placeholder/mock during initial build and tell me exactly where to place the real file once I have it.

## Constraints that still apply to all of the above
- No paid tier or credit card requirement for any service added — ZeptoMail's free tier and FCM are both genuinely free at this project's expected scale.
- Identity/content separation must not be weakened by these changes — FCM tokens and email addresses must remain linkable only via anonymous_id, never joined to `identities` directly in a way that breaks the existing guarantee.
- Do not change or touch the triage engine, escalation logic, or database migrations already completed — this is purely additive infrastructure.

## Deliverable
Show me the plan first (what files change, what new env vars are introduced, where Firebase config goes). After I approve, implement all three items above. Confirm existing modules 1–5 still function unchanged after these additions — run through the auth → check-in → tier flow and confirm no regression.
