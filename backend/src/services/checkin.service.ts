import crypto from "crypto";
import { query, queryOne } from "../config/database";
import { TIER_THRESHOLDS, EXAM_STRESS_TIER_OFFSET } from "../config/constants";
import { CheckIn, TierResult } from "../types";

export const QUESTIONS = [
  {
    id: "Q1",
    text: "Over the last 2 weeks, how often have you felt nervous, anxious, or on edge?",
    instrument: "GAD-2",
    measures: "Anxiety",
    options: [
      { label: "Not at all", value: 0 },
      { label: "Several days", value: 1 },
      { label: "More than half the days", value: 2 },
      { label: "Nearly every day", value: 3 },
    ],
  },
  {
    id: "Q2",
    text: "Over the last 2 weeks, how often have you not been able to stop or control worrying?",
    instrument: "GAD-2",
    measures: "Anxiety",
    options: [
      { label: "Not at all", value: 0 },
      { label: "Several days", value: 1 },
      { label: "More than half the days", value: 2 },
      { label: "Nearly every day", value: 3 },
    ],
  },
  {
    id: "Q3",
    text: "Over the last 2 weeks, how often have you felt down, depressed, or hopeless?",
    instrument: "PHQ-2",
    measures: "Depression",
    options: [
      { label: "Not at all", value: 0 },
      { label: "Several days", value: 1 },
      { label: "More than half the days", value: 2 },
      { label: "Nearly every day", value: 3 },
    ],
  },
  {
    id: "Q4",
    text: "Over the last 2 weeks, how often have you had little interest or pleasure in doing things?",
    instrument: "PHQ-2",
    measures: "Depression",
    options: [
      { label: "Not at all", value: 0 },
      { label: "Several days", value: 1 },
      { label: "More than half the days", value: 2 },
      { label: "Nearly every day", value: 3 },
    ],
  },
  {
    id: "Q5",
    text: "Over the last 2 weeks, how often have you had thoughts that you would be better off dead or of hurting yourself?",
    instrument: "PHQ-9 item 9",
    measures: "Self-harm",
    options: [
      { label: "Not at all", value: 0 },
      { label: "Several days", value: 1 },
      { label: "More than half the days", value: 2 },
      { label: "Nearly every day", value: 3 },
    ],
  },
];

export function calculateTier(
  answers: { question_id: string; value: number }[],
  examMode = false
): TierResult {
  const scoreMap: Record<string, number> = {};
  for (const a of answers) {
    scoreMap[a.question_id] = a.value;
  }

  const q5Score = scoreMap["Q5"] ?? 0;
  const totalQ1Q4 = (scoreMap["Q1"] ?? 0) + (scoreMap["Q2"] ?? 0) + (scoreMap["Q3"] ?? 0) + (scoreMap["Q4"] ?? 0);
  const totalAll = totalQ1Q4 + q5Score;

  let tier: "green" | "amber" | "red";
  let ruleMatched: string;

  // Q5 is a hard red flag — any non-zero answer triggers immediate RED
  if (q5Score >= 1) {
    tier = "red";
    ruleMatched = "self_harm_q5";
  } else {
    // In exam stress mode, lower the amber threshold by 1
    const greenMax = examMode
      ? TIER_THRESHOLDS.GREEN_MAX - EXAM_STRESS_TIER_OFFSET
      : TIER_THRESHOLDS.GREEN_MAX;
    const amberMax = examMode
      ? TIER_THRESHOLDS.AMBER_MAX - EXAM_STRESS_TIER_OFFSET
      : TIER_THRESHOLDS.AMBER_MAX;

    if (totalQ1Q4 <= greenMax) {
      tier = "green";
      ruleMatched = "score_green";
    } else if (totalQ1Q4 <= amberMax) {
      tier = "amber";
      ruleMatched = "score_amber";
    } else {
      tier = "red";
      ruleMatched = "score_red_high";
    }
  }

  return {
    tier,
    score: totalAll,
    reasoning: {
      rule_matched: ruleMatched,
      score_breakdown: scoreMap,
    },
  };
}

export async function submitCheckIn(
  anonymousId: string,
  answers: { question_id: string; value: number }[],
  contextTags: Record<string, string | null> = {},
  examMode = false
): Promise<CheckIn> {
  const { tier, score, reasoning } = calculateTier(answers, examMode);

  const checkIn = await queryOne<CheckIn>(
    `INSERT INTO check_ins (id, anonymous_id, question_set, answers, total_score, tier, tier_reasoning, context_tags)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [
      crypto.randomUUID(),
      anonymousId,
      "phq4_gad2_v1",
      JSON.stringify(answers),
      score,
      tier,
      JSON.stringify(reasoning),
      JSON.stringify(contextTags),
    ]
  );

  if (!checkIn) {
    throw Object.assign(new Error("Failed to create check-in"), {
      statusCode: 500,
    });
  }

  // Record tier event
  await query(
    `INSERT INTO tier_events (id, anonymous_id, tier, source, reasoning)
     VALUES ($1, $2, $3, $4, $5)`,
    [
      crypto.randomUUID(),
      anonymousId,
      tier,
      "check_in",
      JSON.stringify(reasoning),
    ]
  );

  return checkIn;
}

export async function getHistory(
  anonymousId: string,
  limit = 10,
  offset = 0
): Promise<CheckIn[]> {
  return query<CheckIn>(
    `SELECT * FROM check_ins
     WHERE anonymous_id = $1
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [anonymousId, limit, offset]
  );
}

export function getQuestionSet() {
  return QUESTIONS;
}
