-- Assumes: 001_initial_schema.sql has already been run.
-- Safe to run on both fresh installs (after 001) and upgrades.
-- Uses IF NOT EXISTS for idempotency.

-- Add consent flag to chat_sessions (idempotent)
ALTER TABLE chat_sessions ADD COLUMN IF NOT EXISTS chat_history_shared BOOLEAN DEFAULT FALSE;

-- Escalation log table (idempotent)
CREATE TABLE IF NOT EXISTS escalation_log (
    id VARCHAR(36) PRIMARY KEY,
    anonymous_id VARCHAR(36) NOT NULL REFERENCES anonymous_profiles(id),
    tier VARCHAR(10) NOT NULL,
    source VARCHAR(50) NOT NULL,
    session_id VARCHAR(36),
    reasoning JSONB,
    alert_sent BOOLEAN DEFAULT FALSE,
    alert_method VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_escalation_log_tier ON escalation_log(tier);
CREATE INDEX IF NOT EXISTS idx_escalation_log_created ON escalation_log(created_at DESC);
