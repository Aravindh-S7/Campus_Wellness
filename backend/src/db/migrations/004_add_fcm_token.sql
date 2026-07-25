-- Assumes: 001_initial_schema.sql has already been run.
-- Adds FCM token storage for push notifications.
ALTER TABLE anonymous_profiles ADD COLUMN IF NOT EXISTS fcm_token TEXT;
