import crypto from 'crypto';
import { query, queryOne } from '../config/database';
import { EscalationLog, ChatSession, ChatMessage, TierEvent } from '../types';

// STUB: Would send via Twilio/WhatsApp in production
function stubAlert(anonymousId: string, tier: string, method: string): void {
  console.log(`[STUB] Would alert on-call teletherapist via ${method} for anonymous_id ${anonymousId} (tier: ${tier})`);
}

export async function handleTierEscalation(
  anonymousId: string,
  tier: string,
  source: string,
  reasoning: object,
  sessionId?: string
): Promise<EscalationLog> {
  const alertSent = tier === 'red';
  const alertMethod = tier === 'red' ? 'twilio_whatsapp' : null;

  if (alertSent && alertMethod) {
    stubAlert(anonymousId, tier, alertMethod);
  }

  const rows = await query<EscalationLog>(
    `INSERT INTO escalation_log (id, anonymous_id, tier, source, session_id, reasoning, alert_sent, alert_method)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [crypto.randomUUID(), anonymousId, tier, source, sessionId || null, JSON.stringify(reasoning), alertSent, alertMethod]
  );

  return rows[0];
}

export async function setChatHistoryShared(sessionId: string, shared: boolean): Promise<void> {
  await query(
    `UPDATE chat_sessions SET chat_history_shared = $1 WHERE id = $2`,
    [shared, sessionId]
  );
}

export async function getEscalatedSessions(): Promise<(ChatSession & { student_tier: string })[]> {
  return query<any>(
    `SELECT cs.*, te.tier as student_tier
     FROM chat_sessions cs
     JOIN tier_events te ON te.anonymous_id = cs.student_anonymous_id
     WHERE cs.status = 'escalated'
       AND te.id = (
         SELECT id FROM tier_events
         WHERE anonymous_id = cs.student_anonymous_id
         ORDER BY created_at DESC LIMIT 1
       )
     ORDER BY cs.ended_at DESC`
  );
}

export async function getEscalationDetail(sessionId: string): Promise<{
  session: ChatSession;
  tierEvent: TierEvent | null;
  messages: ChatMessage[];
  escalationLog: EscalationLog | null;
}> {
  const session = await queryOne<ChatSession>(
    `SELECT * FROM chat_sessions WHERE id = $1`, [sessionId]
  );

  if (!session) return { session: null as any, tierEvent: null, messages: [], escalationLog: null };

  const tierEvent = await queryOne<TierEvent>(
    `SELECT * FROM tier_events
     WHERE anonymous_id = $1
     ORDER BY created_at DESC LIMIT 1`,
    [session.student_anonymous_id]
  );

  // Only return messages if consent was given
  const messages = session.chat_history_shared
    ? await query<ChatMessage>(
        `SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC`,
        [sessionId]
      )
    : [];

  const escalationLog = await queryOne<EscalationLog>(
    `SELECT * FROM escalation_log WHERE session_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [sessionId]
  );

  return { session, tierEvent, messages, escalationLog };
}

export async function getEscalationLog(anonymousId: string): Promise<EscalationLog[]> {
  return query<EscalationLog>(
    `SELECT * FROM escalation_log WHERE anonymous_id = $1 ORDER BY created_at DESC`,
    [anonymousId]
  );
}
