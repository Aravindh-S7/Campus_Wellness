-- Assumes: empty database (no prior tables).
-- CRITICAL: identities and anonymous_profiles have NO foreign key between them.
-- The anonymous_id is the only shared value, stored ephemerally during verification.

-- ============================================================
-- GROUP A: Identity / Verification (auth-only, never joined to content)
-- ============================================================

CREATE TABLE identities (
    id              VARCHAR(36) PRIMARY KEY,
    email           VARCHAR(255) UNIQUE NOT NULL,
    is_verified     BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- GROUP B: Anonymous Profiles & Content
-- ============================================================

CREATE TABLE anonymous_profiles (
    id                      VARCHAR(36) PRIMARY KEY,
    display_name            VARCHAR(100) NOT NULL,
    avatar_url              VARCHAR(255),
    gender_preference       VARCHAR(20) CHECK (gender_preference IN ('male', 'female', 'prefer_not_to_say')),
    year_of_study           VARCHAR(20),
    department              VARCHAR(100),
    hostel_status           VARCHAR(20) CHECK (hostel_status IN ('hostel', 'day_scholar', 'prefer_not_to_say')),
    is_peer_listener        BOOLEAN DEFAULT FALSE,
    certification_status    VARCHAR(20) DEFAULT 'none' CHECK (certification_status IN ('none', 'pending', 'active', 'inactive')),
    weekly_session_count    INTEGER DEFAULT 0,
    is_online               BOOLEAN DEFAULT FALSE,
    created_at              TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Check-in responses
CREATE TABLE check_ins (
    id              VARCHAR(36) PRIMARY KEY,
    anonymous_id    VARCHAR(36) NOT NULL REFERENCES anonymous_profiles(id),
    question_set    VARCHAR(50) DEFAULT 'phq4_gad2_v1',
    answers         JSONB NOT NULL,
    total_score     INTEGER NOT NULL,
    tier            VARCHAR(10) NOT NULL CHECK (tier IN ('green', 'amber', 'red')),
    tier_reasoning  JSONB,
    context_tags    JSONB,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_check_ins_anonymous_id ON check_ins(anonymous_id);
CREATE INDEX idx_check_ins_tier ON check_ins(tier);
CREATE INDEX idx_check_ins_created_at ON check_ins(created_at DESC);

-- Tier history (every tier assignment)
CREATE TABLE tier_events (
    id              VARCHAR(36) PRIMARY KEY,
    anonymous_id    VARCHAR(36) NOT NULL REFERENCES anonymous_profiles(id),
    tier            VARCHAR(10) NOT NULL CHECK (tier IN ('green', 'amber', 'red')),
    source          VARCHAR(50) NOT NULL,
    reasoning       JSONB,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tier_events_anonymous_id ON tier_events(anonymous_id);
CREATE INDEX idx_tier_events_created_at ON tier_events(created_at DESC);

-- Chat sessions
CREATE TABLE chat_sessions (
    id                      VARCHAR(36) PRIMARY KEY,
    student_anonymous_id    VARCHAR(36) NOT NULL REFERENCES anonymous_profiles(id),
    listener_anonymous_id   VARCHAR(36),
    status                  VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'closed', 'escalated')),
    chat_history_shared     BOOLEAN DEFAULT FALSE,
    started_at              TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at                TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_chat_sessions_student ON chat_sessions(student_anonymous_id);
CREATE INDEX idx_chat_sessions_status ON chat_sessions(status);

-- Chat messages
CREATE TABLE chat_messages (
    id                  VARCHAR(36) PRIMARY KEY,
    session_id          VARCHAR(36) NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    sender_anonymous_id VARCHAR(36) NOT NULL,
    content             TEXT NOT NULL,
    flagged             BOOLEAN DEFAULT FALSE,
    flag_reasons        JSONB,
    created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_chat_messages_session ON chat_messages(session_id);

-- Flagged content log
CREATE TABLE flagged_content (
    id                      VARCHAR(36) PRIMARY KEY,
    source                  VARCHAR(50) NOT NULL,
    source_id               VARCHAR(36) NOT NULL,
    anonymous_id            VARCHAR(36) NOT NULL,
    trigger_pattern         VARCHAR(255),
    matched_text            TEXT,
    auto_tier_escalation    BOOLEAN DEFAULT FALSE,
    reviewed                BOOLEAN DEFAULT FALSE,
    created_at              TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_flagged_content_anonymous ON flagged_content(anonymous_id);
CREATE INDEX idx_flagged_content_source ON flagged_content(source, source_id);

-- Self-help resources
CREATE TABLE self_help_resources (
    id              VARCHAR(36) PRIMARY KEY,
    title           VARCHAR(255) NOT NULL,
    content_type    VARCHAR(50) NOT NULL,
    body            TEXT NOT NULL,
    tags            JSONB NOT NULL DEFAULT '[]',
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_self_help_resources_tags ON self_help_resources USING GIN(tags);

-- Post-crisis follow-up schedule
CREATE TABLE follow_ups (
    id              VARCHAR(36) PRIMARY KEY,
    anonymous_id    VARCHAR(36) NOT NULL REFERENCES anonymous_profiles(id),
    scheduled_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    completed       BOOLEAN DEFAULT FALSE,
    tier_event_id   VARCHAR(36) REFERENCES tier_events(id),
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_follow_ups_anonymous ON follow_ups(anonymous_id);
CREATE INDEX idx_follow_ups_status ON follow_ups(completed);
CREATE INDEX idx_follow_ups_scheduled ON follow_ups(scheduled_at);

-- Session feedback
CREATE TABLE session_feedback (
    id VARCHAR(36) PRIMARY KEY,
    session_id VARCHAR(36) NOT NULL REFERENCES chat_sessions(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    was_helpful BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_session_feedback_session ON session_feedback(session_id);

-- Queued callbacks (when no listener available)
CREATE TABLE pending_callbacks (
    id VARCHAR(36) PRIMARY KEY,
    anonymous_id VARCHAR(36) NOT NULL REFERENCES anonymous_profiles(id),
    gender_preference VARCHAR(20),
    status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'matched', 'expired')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX idx_pending_callbacks_status ON pending_callbacks(status);

-- Escalation log (all escalation events, no identity-linkable fields)
CREATE TABLE escalation_log (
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
CREATE INDEX idx_escalation_log_tier ON escalation_log(tier);
CREATE INDEX idx_escalation_log_created ON escalation_log(created_at DESC);
