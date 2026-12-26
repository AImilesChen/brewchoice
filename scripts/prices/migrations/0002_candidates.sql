CREATE TABLE IF NOT EXISTS model_candidates(
 page TEXT PRIMARY KEY, identity_key TEXT NOT NULL, checked TEXT NOT NULL, data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS candidate_identity ON model_candidates(identity_key);
