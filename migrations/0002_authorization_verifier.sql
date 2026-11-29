CREATE TABLE authorizations_new (
  state TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  repo TEXT NOT NULL,
  verifier TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

INSERT INTO authorizations_new (state, owner, repo, verifier, expires_at)
SELECT state, owner, repo, '', expires_at FROM authorizations;

DROP TABLE authorizations;
ALTER TABLE authorizations_new RENAME TO authorizations;
CREATE INDEX authorizations_expiry ON authorizations(expires_at);
