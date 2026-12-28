-- name: AddAccount :one
INSERT INTO accounts (name, email, password_hash) VALUES ($1, $2, $3)
RETURNING id;

-- name: FindPassword :one
SELECT id, password_hash FROM accounts WHERE lower(email) = lower(sqlc.arg('email')::text);

-- name: AddSession :execrows
-- Nothing for someone who is blocked.
INSERT INTO sessions (token_hash, account_id, expires_at)
SELECT sqlc.arg('token_hash')::bytea, a.id, sqlc.arg('expires_at')::timestamptz
FROM accounts a
WHERE a.id = sqlc.arg('account_id') AND a.blocked_at IS NULL;

-- name: DeleteExpiredSessions :exec
DELETE FROM sessions WHERE expires_at <= $1;

-- name: DeleteSession :exec
DELETE FROM sessions WHERE token_hash = $1;

-- name: FindAccountOfSession :one
SELECT a.id, a.name, a.email, a.email_confirmed_at, a.google_subject, a.bio
FROM sessions s
JOIN accounts a ON a.id = s.account_id
WHERE s.token_hash = $1 AND s.expires_at > sqlc.arg('now') AND a.blocked_at IS NULL;

-- name: UpdateProfile :exec
UPDATE accounts SET name = $2, bio = $3 WHERE id = $1;

-- name: AddSampleStudent :exec
INSERT INTO accounts (name, email, email_confirmed_at, google_subject) VALUES ($1, $2, now(), $3)
ON CONFLICT DO NOTHING;

-- name: FindAccountOfGoogle :one
SELECT id FROM accounts WHERE google_subject = $1;

-- name: UpdatePassword :exec
UPDATE accounts SET password_hash = $2 WHERE id = $1;

-- name: DeleteOtherSessions :exec
DELETE FROM sessions WHERE account_id = $1 AND token_hash <> $2;
