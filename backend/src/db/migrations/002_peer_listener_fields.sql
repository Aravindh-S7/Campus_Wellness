-- Assumes: 001_initial_schema.sql has already been run.
-- This migration is safe to run on both fresh installs (after 001) and upgrades
-- (from a pre-002 version of 001 that lacked these columns/tables).
-- All statements use IF NOT EXISTS / ADD COLUMN IF NOT EXISTS for idempotency.

-- Add peer listener fields to anonymous_profiles (idempotent)
ALTER TABLE anonymous_profiles ADD COLUMN IF NOT EXISTS is_peer_listener BOOLEAN DEFAULT FALSE;
ALTER TABLE anonymous_profiles ADD COLUMN IF NOT EXISTS certification_status VARCHAR(20) DEFAULT 'none' CHECK (certification_status IN ('none', 'pending', 'active', 'inactive'));
ALTER TABLE anonymous_profiles ADD COLUMN IF NOT EXISTS weekly_session_count INTEGER DEFAULT 0;
ALTER TABLE anonymous_profiles ADD COLUMN IF NOT EXISTS is_online BOOLEAN DEFAULT FALSE;

-- Session feedback table (idempotent)
CREATE TABLE IF NOT EXISTS session_feedback (
    id VARCHAR(36) PRIMARY KEY,
    session_id VARCHAR(36) NOT NULL REFERENCES chat_sessions(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    was_helpful BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_session_feedback_session ON session_feedback(session_id);

-- Queued callbacks (when no listener available, idempotent)
CREATE TABLE IF NOT EXISTS pending_callbacks (
    id VARCHAR(36) PRIMARY KEY,
    anonymous_id VARCHAR(36) NOT NULL REFERENCES anonymous_profiles(id),
    gender_preference VARCHAR(20),
    status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'matched', 'expired')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pending_callbacks_status ON pending_callbacks(status);
