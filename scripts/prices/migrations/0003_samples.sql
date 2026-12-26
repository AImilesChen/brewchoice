CREATE TABLE IF NOT EXISTS price_samples (
 page TEXT NOT NULL, checked TEXT NOT NULL, cents INTEGER NOT NULL CHECK(cents>0),
 PRIMARY KEY(page,checked)
);
CREATE INDEX IF NOT EXISTS samples_checked ON price_samples(checked);
-- Keep changes previously recorded, plus the last successful observation, once only.
CREATE TABLE IF NOT EXISTS pilot_migrations(name TEXT PRIMARY KEY);
INSERT OR IGNORE INTO price_samples(page,checked,cents)
 SELECT page,checked,cents FROM price_history WHERE NOT EXISTS (SELECT 1 FROM pilot_migrations WHERE name='samples');
INSERT OR IGNORE INTO price_samples(page,checked,cents)
 SELECT page,checked,last_good FROM observations
 WHERE last_good>0 AND json_extract(data,'$.status')='matched'
 AND NOT EXISTS (SELECT 1 FROM pilot_migrations WHERE name='samples');
INSERT OR IGNORE INTO pilot_migrations VALUES('samples');
