/*
# Create Messages Table for Security Scanner

## 1. New Tables

### `messages`
- `id` (uuid, primary key, auto-generated)
- `sender` (text, not null) - Name of the message sender
- `content` (text, not null) - Full message content
- `attachments` (jsonb, default '[]') - Array of attachment objects with file info
- `classification` (text, not null) - Message classification: 'safe', 'suspicious', 'harmful'
- `threat_score` (real, not null, default 0) - Threat score from 0 to 1
- `blurred_phrases` (jsonb, default '[]') - Array of blurred phrase objects
- `action_taken` (text) - User action: 'blocked', 'allowed', null
- `virustotal_results` (jsonb) - VirusTotal scan results
- `keyword_matches` (jsonb, default '[]') - Array of matched suspicious keywords
- `timestamp` (timestamptz, default now())
- `created_at` (timestamptz, default now())

### `settings`
- `id` (uuid, primary key, auto-generated)
- `threat_threshold` (real, default 0.5) - Threshold for flagging threats
- `auto_blur_enabled` (boolean, default true) - Enable/disable automatic text blurring
- `blur_intensity` (integer, default 5) - Blur intensity level (1-10)
- `virustotal_api_key` (text) - VirusTotal API key
- `blocked_senders` (jsonb, default '[]') - Array of blocked sender names
- `updated_at` (timestamptz, default now())

### `suspicious_keywords`
- `id` (uuid, primary key, auto-generated)
- `keyword` (text, unique, not null) - Suspicious keyword or phrase
- `weight` (real, default 0.1) - Weight for threat score calculation
- `enabled` (boolean, default true) - Whether keyword is active
- `created_at` (timestamptz, default now())

## 2. Security
- No RLS enabled - public access for demonstration purposes
- All tables are accessible without authentication

## 3. Initial Data
- Pre-populate suspicious_keywords with common threat indicators
- Create default settings entry
*/

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender text NOT NULL,
  content text NOT NULL,
  attachments jsonb DEFAULT '[]'::jsonb,
  classification text NOT NULL CHECK (classification IN ('safe', 'suspicious', 'harmful')),
  threat_score real NOT NULL DEFAULT 0 CHECK (threat_score >= 0 AND threat_score <= 1),
  blurred_phrases jsonb DEFAULT '[]'::jsonb,
  action_taken text CHECK (action_taken IN ('blocked', 'allowed') OR action_taken IS NULL),
  virustotal_results jsonb,
  keyword_matches jsonb DEFAULT '[]'::jsonb,
  timestamp timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create settings table
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  threat_threshold real DEFAULT 0.5 CHECK (threat_threshold >= 0 AND threat_threshold <= 1),
  auto_blur_enabled boolean DEFAULT true,
  blur_intensity integer DEFAULT 5 CHECK (blur_intensity >= 1 AND blur_intensity <= 10),
  virustotal_api_key text,
  blocked_senders jsonb DEFAULT '[]'::jsonb,
  updated_at timestamptz DEFAULT now()
);

-- Create suspicious_keywords table
CREATE TABLE IF NOT EXISTS suspicious_keywords (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword text UNIQUE NOT NULL,
  weight real DEFAULT 0.1 CHECK (weight >= 0 AND weight <= 1),
  enabled boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_messages_classification ON messages(classification);
CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender);
CREATE INDEX IF NOT EXISTS idx_suspicious_keywords_enabled ON suspicious_keywords(enabled);

-- Insert default settings
INSERT INTO settings (id, threat_threshold, auto_blur_enabled, blur_intensity)
VALUES (gen_random_uuid(), 0.5, true, 5);

-- Insert default suspicious keywords
INSERT INTO suspicious_keywords (keyword, weight, enabled) VALUES
  ('urgent', 0.15, true),
  ('lottery', 0.2, true),
  ('click here', 0.15, true),
  ('winner', 0.2, true),
  ('prize', 0.18, true),
  ('verify account', 0.25, true),
  ('congratulations', 0.15, true),
  ('act now', 0.18, true),
  ('limited time', 0.15, true),
  ('free money', 0.25, true),
  ('claim now', 0.2, true),
  ('suspicious activity', 0.2, true),
  ('confirm identity', 0.22, true),
  ('account suspended', 0.25, true),
  ('reset password', 0.18, true)
ON CONFLICT (keyword) DO NOTHING;