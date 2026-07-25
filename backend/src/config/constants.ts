export const ALLOWED_EMAIL_DOMAINS: string[] = (
  process.env.ALLOWED_DOMAINS || ""
)
  .split(",")
  .map((d) => d.trim())
  .filter(Boolean);

export const TIER_THRESHOLDS = {
  GREEN_MAX: 4,
  AMBER_MAX: 8,
  RED_MIN: 9,
} as const;

export const SELF_HARM_QUESTION_ID = "Q5";

export const EXAM_STRESS_TIER_OFFSET = 1;

export const WEEKLY_SESSION_CAP = 10;
export const MATCH_WAIT_TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes
export const CALLBACK_EXPIRY_MS = 3 * 60 * 1000; // 3 minutes
