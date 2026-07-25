export interface Identity {
  id: string;
  email: string;
  is_verified: boolean;
  created_at: Date;
}

export interface AnonymousProfile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  gender_preference: string | null;
  year_of_study: string | null;
  department: string | null;
  hostel_status: string | null;
  fcm_token: string | null;
  created_at: Date;
}

export interface CheckIn {
  id: string;
  anonymous_id: string;
  question_set: string;
  answers: CheckInAnswer[];
  total_score: number;
  tier: "green" | "amber" | "red";
  tier_reasoning: object | null;
  context_tags: object | null;
  created_at: Date;
}

export interface CheckInAnswer {
  question_id: string;
  score: number;
}

export interface TierEvent {
  id: string;
  anonymous_id: string;
  tier: "green" | "amber" | "red";
  source: string;
  reasoning: object | null;
  created_at: Date;
}

export interface TierResult {
  tier: "green" | "amber" | "red";
  score: number;
  reasoning: {
    rule_matched: string;
    score_breakdown: Record<string, number>;
  };
}

export interface ChatSession {
  id: string;
  student_anonymous_id: string;
  listener_anonymous_id: string | null;
  status: "active" | "closed" | "escalated";
  chat_history_shared: boolean;
  started_at: Date;
  ended_at: Date | null;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  sender_anonymous_id: string;
  content: string;
  flagged: boolean;
  flag_reasons: any;
  created_at: Date;
}

export interface SessionFeedback {
  id: string;
  session_id: string;
  rating: number | null;
  was_helpful: boolean | null;
  created_at: Date;
}

export interface PendingCallback {
  id: string;
  anonymous_id: string;
  gender_preference: string | null;
  status: "waiting" | "matched" | "expired";
  created_at: Date;
  expires_at: Date;
}

export interface JwtPayload {
  anonymous_id: string;
  iat: number;
  exp: number;
}

export interface EscalationLog {
  id: string;
  anonymous_id: string;
  tier: string;
  source: string;
  session_id: string | null;
  reasoning: object | null;
  alert_sent: boolean;
  alert_method: string | null;
  created_at: Date;
}

export interface SelfHelpResource {
  id: string;
  title: string;
  content_type: string;
  body: string;
  tags: string[];
  created_at: Date;
}
