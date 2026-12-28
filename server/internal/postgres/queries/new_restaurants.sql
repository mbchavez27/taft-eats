-- name: LockNewRestaurants :exec
-- One new place at a time, so two people can't add the same one at once. Ends with the transaction.
SELECT pg_advisory_xact_lock(6060);

-- name: CountNewRestaurants :one
-- Hidden ones count too, or hiding spam would make room for more.
SELECT count(*) FROM restaurants WHERE added_by = sqlc.arg('account_id')::uuid AND created_at >= sqlc.arg('since');

-- name: ListPlaces :many
SELECT id, name, cuisine, landmark_id, latitude, longitude, (id NOT IN (SELECT s.id FROM shown_restaurants s))::boolean AS is_hidden
FROM restaurants
ORDER BY created_at, id;

-- name: ListFreePhotos :many
-- The clean-up skips these until the place is saved.
SELECT p.id FROM photos p
WHERE p.added_by = sqlc.arg('account_id')::uuid AND NOT EXISTS (SELECT FROM restaurant_photos r WHERE r.photo_id = p.id)
FOR KEY SHARE;

-- name: ListRestaurantsOfStudent :many
SELECT id FROM restaurants
WHERE added_by = sqlc.arg('account_id')::uuid AND id IN (SELECT s.id FROM shown_restaurants s)
ORDER BY created_at DESC, id;
