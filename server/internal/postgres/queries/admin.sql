-- name: ListNewestRestaurants :many
SELECT r.id, r.name, r.created_at, (r.hidden_at IS NOT NULL)::boolean AS is_hidden,
       a.id AS account_id, a.name AS account_name, (a.blocked_at IS NOT NULL)::boolean AS is_blocked
FROM restaurants r
LEFT JOIN accounts a ON a.id = r.added_by
ORDER BY r.created_at DESC, r.id
LIMIT $1;

-- name: SetRestaurantHidden :one
UPDATE restaurants SET hidden_at = CASE WHEN sqlc.arg('is_hidden')::boolean THEN coalesce(hidden_at, now()) END
WHERE id = $1
RETURNING name;

-- name: SetAccountBlocked :one
UPDATE accounts SET blocked_at = CASE WHEN sqlc.arg('is_blocked')::boolean THEN coalesce(blocked_at, now()) END
WHERE id = $1
RETURNING name;
