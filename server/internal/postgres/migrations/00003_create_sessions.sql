-- +goose Up
ALTER TABLE accounts
    -- Only for people who sign in with a password. Never the password itself.
    ADD COLUMN password_hash  text CHECK (password_hash <> ''),
    -- Only for people who sign in with Google: who they are there.
    ADD COLUMN google_subject text UNIQUE CHECK (google_subject <> '');

CREATE TABLE sessions (
    -- The browser has the token. A stolen copy of this table lets nobody in.
    token_hash bytea PRIMARY KEY,
    account_id uuid NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_account ON sessions (account_id);
CREATE INDEX sessions_expiry ON sessions (expires_at);

-- +goose Down
DROP TABLE sessions;
ALTER TABLE accounts DROP COLUMN password_hash, DROP COLUMN google_subject;
