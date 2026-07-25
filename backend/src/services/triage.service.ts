import crypto from "crypto";
import { queryOne, query } from "../config/database";
import * as escalationService from "./escalation.service";

// Red flag patterns — deliberately over-inclusive (false positives acceptable, false negatives not)
const RED_FLAGS: RegExp[] = [
  /want\s+to\s+die/i,
  /kill\s+myself/i,
  /end\s+(my\s+)?life/i,
  /suicide/i,
  /self[\s-]?harm/i,
  /cutting\s+myself/i,
  /no\s+reason\s+to\s+live/i,
  /better\s+off\s+dead/i,
  /hang\s+myself/i,
  /overdose/i,
  /jump\s+off/i,
  /can.t\s+go\s+on/i,
  /end\s+it\s+all/i,
  /want\s+to\s+disappear/i,
  /nobody\s+would\s+(care|miss)/i,
  /burden\s+to\s+everyone/i,
];

// Amber flag patterns — concerning but not immediately dangerous
const AMBER_FLAGS: RegExp[] = [
  /feel\s+hopeless/i,
  /can.t\s+sleep/i,
  /can.t\s+eat/i,
  /feel\s+empty/i,
  /nothing\s+matters/i,
  /exhausted\s+all\s+the\s+time/i,
  /don.t\s+care\s+anymore/i,
  /feel\s+trapped/i,
  /everything\s+is\s+falling/i,
];

export interface ScanResult {
  flagged: boolean;
  level: "red" | "amber" | null;
  matchedPatterns: string[];
}

export function scanMessage(message: string): ScanResult {
  const matchedPatterns: string[] = [];

  for (const pattern of RED_FLAGS) {
    if (pattern.test(message)) {
      matchedPatterns.push(pattern.source);
    }
  }

  if (matchedPatterns.length > 0) {
    return { flagged: true, level: "red", matchedPatterns };
  }

  for (const pattern of AMBER_FLAGS) {
    if (pattern.test(message)) {
      matchedPatterns.push(pattern.source);
    }
  }

  if (matchedPatterns.length > 0) {
    return { flagged: true, level: "amber", matchedPatterns };
  }

  return { flagged: false, level: null, matchedPatterns: [] };
}

export async function getCurrentTier(
  anonymousId: string
): Promise<string | null> {
  const event = await queryOne<{ tier: string }>(
    `SELECT tier FROM tier_events
     WHERE anonymous_id = $1
     ORDER BY created_at DESC
     LIMIT 1`,
    [anonymousId]
  );
  return event?.tier ?? null;
}

export async function escalateTier(
  anonymousId: string,
  newTier: string,
  source: string,
  reasoning: object
): Promise<void> {
  // Tier can only escalate, never de-escalate
  const currentTier = await getCurrentTier(anonymousId);

  const tierOrder = { green: 0, amber: 1, red: 2 };
  const currentLevel = currentTier ? (tierOrder[currentTier as keyof typeof tierOrder] ?? -1) : -1;
  const newLevel = tierOrder[newTier as keyof typeof tierOrder] ?? 0;

  if (newLevel <= currentLevel) {
    // New tier is not higher — skip
    return;
  }

  await query(
    `INSERT INTO tier_events (id, anonymous_id, tier, source, reasoning)
     VALUES ($1, $2, $3, $4, $5)`,
    [crypto.randomUUID(), anonymousId, newTier, source, JSON.stringify(reasoning)]
  );

  // Log escalation event and alert on red tier
  if (newTier === 'red' || newTier === 'amber') {
    await escalationService.handleTierEscalation(anonymousId, newTier, source, reasoning);
  }

  if (newTier === "red") {
    console.log(
      `[TRIAGE ESCALATION] Anonymous user ${anonymousId} escalated to RED via ${source}`
    );
  }
}
