-- name: CountPhotos :one
SELECT count(*) FROM photos WHERE added_by = sqlc.arg('account_id')::uuid AND added_at >= sqlc.arg('since');

-- name: AddPhoto :exec
INSERT INTO photos (id, added_by, added_at) VALUES ($1, sqlc.arg('account_id')::uuid, $2);

-- name: ForgetPhoto :one
-- A second server skips the one that the first is busy with.
DELETE FROM photos WHERE id = (
    SELECT p.id FROM photos p
    WHERE p.added_at < sqlc.arg('before') AND NOT EXISTS (SELECT FROM restaurant_photos r WHERE r.photo_id = p.id)
    ORDER BY p.added_at
    LIMIT 1
    FOR UPDATE SKIP LOCKED
)
RETURNING id;
