import crypto from "crypto";
import { query, queryOne } from "../config/database";
import * as triageService from "./triage.service";
import { ChatSession, ChatMessage, SessionFeedback, PendingCallback } from "../types";

export async function findAvailableListener(
  preferredGender: string | null
): Promise<any | null> {
  // Try preferred gender first if specified
  if (preferredGender && preferredGender !== "prefer_not_to_say") {
    const preferred = await queryOne<any>(
      `SELECT * FROM anonymous_profiles
       WHERE is_peer_listener = true
         AND certification_status = 'active'
         AND is_online = true
         AND weekly_session_count < 10
         AND gender_preference = $1
       ORDER BY weekly_session_count ASC
       LIMIT 1`,
      [preferredGender]
    );
    if (preferred) return preferred;
  }

  // Fall back to any available listener
  return queryOne<any>(
    `SELECT * FROM anonymous_profiles
     WHERE is_peer_listener = true
       AND certification_status = 'active'
       AND is_online = true
       AND weekly_session_count < 10
     ORDER BY weekly_session_count ASC
     LIMIT 1`,
    []
  );
}

export async function createSession(
  studentAnonymousId: string
): Promise<{ session: ChatSession | null; queuedCallback: boolean }> {
  const student = await queryOne<{ gender_preference: string | null }>(
    `SELECT gender_preference FROM anonymous_profiles WHERE id = $1`,
    [studentAnonymousId]
  );

  const listener = await findAvailableListener(student?.gender_preference ?? null);

  if (listener) {
    const sessionId = crypto.randomUUID();
    const rows = await query<ChatSession>(
      `INSERT INTO chat_sessions (id, student_anonymous_id, listener_anonymous_id, status)
       VALUES ($1, $2, $3, 'active')
       RETURNING *`,
      [sessionId, studentAnonymousId, listener.id]
    );
    await query(
      `UPDATE anonymous_profiles SET weekly_session_count = weekly_session_count + 1 WHERE id = $1`,
      [listener.id]
    );
    return { session: rows[0], queuedCallback: false };
  }

  // No listener available — queue callback
  const callbackId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 3 * 60 * 1000);
  await query(
    `INSERT INTO pending_callbacks (id, anonymous_id, gender_preference, status, expires_at)
     VALUES ($1, $2, $3, 'waiting', $4)`,
    [callbackId, studentAnonymousId, student?.gender_preference ?? null, expiresAt]
  );

  return { session: null, queuedCallback: true };
}

export async function acceptSession(
  sessionId: string,
  listenerAnonymousId: string
): Promise<ChatSession | null> {
  const rows = await query<ChatSession>(
    `UPDATE chat_sessions
     SET listener_anonymous_id = $1, status = 'active'
     WHERE id = $2 AND listener_anonymous_id IS NULL
     RETURNING *`,
    [listenerAnonymousId, sessionId]
  );

  if (rows.length > 0) {
    await query(
      `UPDATE anonymous_profiles SET weekly_session_count = weekly_session_count + 1 WHERE id = $1`,
      [listenerAnonymousId]
    );
  }

  return rows[0] ?? null;
}

export async function endSession(
  sessionId: string,
  status: "closed" | "escalated" = "closed"
): Promise<void> {
  await query(
    `UPDATE chat_sessions SET status = $1, ended_at = NOW() WHERE id = $2`,
    [status, sessionId]
  );
}

export async function saveMessage(
  sessionId: string,
  senderAnonymousId: string,
  content: string
): Promise<ChatMessage> {
  const scan = triageService.scanMessage(content);

  const rows = await query<ChatMessage>(
    `INSERT INTO chat_messages (id, session_id, sender_anonymous_id, content, flagged, flag_reasons)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      crypto.randomUUID(),
      sessionId,
      senderAnonymousId,
      content,
      scan.flagged,
      scan.flagged ? JSON.stringify({ level: scan.level, patterns: scan.matchedPatterns }) : null,
    ]
  );

  const savedMessage = rows[0];

  if (scan.flagged) {
    // Insert into flagged_content
    await query(
      `INSERT INTO flagged_content (id, source, source_id, anonymous_id, trigger_pattern, matched_text, auto_tier_escalation)
       VALUES ($1, 'chat_message', $2, $3, $4, $5, $6)`,
      [
        crypto.randomUUID(),
        savedMessage.id,
        senderAnonymousId,
        scan.matchedPatterns.join(", "),
        content,
        true,
      ]
    );

    // Escalate tier based on severity
    if (scan.level === "red") {
      await triageService.escalateTier(senderAnonymousId, "red", "chat_flag", {
        matched_patterns: scan.matchedPatterns,
        session_id: sessionId,
      });
    } else if (scan.level === "amber") {
      await triageService.escalateTier(senderAnonymousId, "amber", "chat_flag", {
        matched_patterns: scan.matchedPatterns,
        session_id: sessionId,
      });
    }
  }

  return savedMessage;
}

export async function getSessionMessages(
  sessionId: string
): Promise<ChatMessage[]> {
  return query<ChatMessage>(
    `SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC`,
    [sessionId]
  );
}

export async function getActiveSessionsForListener(
  listenerAnonymousId: string
): Promise<ChatSession[]> {
  return query<ChatSession>(
    `SELECT * FROM chat_sessions WHERE listener_anonymous_id = $1 AND status = 'active'`,
    [listenerAnonymousId]
  );
}

export async function getSessionsForStudent(
  studentAnonymousId: string
): Promise<ChatSession[]> {
  return query<ChatSession>(
    `SELECT * FROM chat_sessions WHERE student_anonymous_id = $1 ORDER BY started_at DESC`,
    [studentAnonymousId]
  );
}

export async function getSessionHistory(
  listenerAnonymousId: string,
  limit = 20
): Promise<ChatSession[]> {
  return query<ChatSession>(
    `SELECT * FROM chat_sessions
     WHERE listener_anonymous_id = $1 AND status IN ('closed', 'escalated')
     ORDER BY ended_at DESC LIMIT $2`,
    [listenerAnonymousId, limit]
  );
}

export async function submitFeedback(
  sessionId: string,
  rating: number | null,
  wasHelpful: boolean | null
): Promise<SessionFeedback> {
  const rows = await query<SessionFeedback>(
    `INSERT INTO session_feedback (id, session_id, rating, was_helpful)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [crypto.randomUUID(), sessionId, rating, wasHelpful]
  );
  return rows[0];
}

export async function setListenerOnline(
  anonymousId: string,
  isOnline: boolean
): Promise<void> {
  await query(
    `UPDATE anonymous_profiles SET is_online = $1 WHERE id = $2`,
    [isOnline, anonymousId]
  );
}

export async function getListenerStats(
  anonymousId: string
): Promise<{ weeklyCount: number; cap: number; certificationStatus: string } | null> {
  const row = await queryOne<{ weekly_session_count: number; certification_status: string }>(
    `SELECT weekly_session_count, certification_status FROM anonymous_profiles WHERE id = $1`,
    [anonymousId]
  );
  if (!row) return null;
  return {
    weeklyCount: row.weekly_session_count,
    cap: 10,
    certificationStatus: row.certification_status,
  };
}

export async function getPendingCallbacks(): Promise<PendingCallback[]> {
  return query<PendingCallback>(
    `SELECT * FROM pending_callbacks WHERE status = 'waiting' AND expires_at > NOW()`
  );
}

export async function resetWeeklySessionCounts(): Promise<void> {
  await query(
    `UPDATE anonymous_profiles SET weekly_session_count = 0 WHERE is_peer_listener = true`
  );
}

export async function isSessionParticipant(
  sessionId: string,
  anonymousId: string
): Promise<boolean> {
  const row = await queryOne<{ id: string }>(
    `SELECT id FROM chat_sessions
     WHERE id = $1 AND (student_anonymous_id = $2 OR listener_anonymous_id = $2)`,
    [sessionId, anonymousId]
  );
  return row !== null;
}

export async function isListener(
  anonymousId: string
): Promise<boolean> {
  const row = await queryOne<{ is_peer_listener: boolean }>(
    `SELECT is_peer_listener FROM anonymous_profiles WHERE id = $1`,
    [anonymousId]
  );
  return row?.is_peer_listener === true;
}
