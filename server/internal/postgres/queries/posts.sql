-- name: LockAccount :exec
-- Whoever posts twice at once waits here, so nobody slips past a daily limit.
SELECT id FROM accounts WHERE id = $1 FOR NO KEY UPDATE;

-- name: LockRestaurant :one
-- Nobody can claim it or change its menu until this is done.
SELECT r.is_claimed FROM restaurants r WHERE r.id = $1 AND r.id IN (SELECT s.id FROM shown_restaurants s) FOR NO KEY UPDATE;

-- name: EditReview :execrows
UPDATE reviews SET stars = $3, text = $4, edited_at = sqlc.arg('now')::timestamptz
WHERE restaurant_id = $1 AND author_id = $2;

-- name: CountNewReviews :one
SELECT count(*) FROM reviews WHERE author_id = $1 AND created_at >= sqlc.arg('since');

-- name: AddReview :exec
INSERT INTO reviews (restaurant_id, author_id, stars, text, created_at) VALUES ($1, $2, $3, $4, $5);

-- name: CountAddedDishes :one
SELECT count(*) FROM menu_items WHERE added_by = sqlc.arg('account_id')::uuid AND added_at >= sqlc.arg('since');

-- name: FindMenuGroup :one
-- However it is spelled, because a group with only hidden dishes is still there.
SELECT id FROM menu_groups WHERE restaurant_id = $1 AND lower(name) = lower(sqlc.arg('name')::text);

-- name: AddLastMenuGroup :one
INSERT INTO menu_groups (restaurant_id, name, position)
VALUES ($1, $2, (SELECT coalesce(max(g.position) + 1, 0) FROM menu_groups g WHERE g.restaurant_id = $1))
RETURNING id;

-- name: AddDish :exec
-- A dish with the same name can only be there when nobody sees it, because whoever added it is blocked. Then this one takes its spot.
INSERT INTO menu_items (group_id, name, price, description, position, added_by, added_at)
VALUES ($1, $2, $3, $4, (SELECT coalesce(max(i.position) + 1, 0) FROM menu_items i WHERE i.group_id = $1), sqlc.arg('added_by')::uuid, $5)
ON CONFLICT (group_id, lower(name)) DO UPDATE
SET name = excluded.name, price = excluded.price, description = excluded.description, added_by = excluded.added_by, added_at = excluded.added_at;

-- name: ListDishesOfStudent :many
SELECT g.restaurant_id, g.name AS group_name, i.name, i.price, i.description
FROM menu_items i
JOIN menu_groups g ON g.id = i.group_id
WHERE i.added_by = sqlc.arg('account_id')::uuid AND g.restaurant_id IN (SELECT s.id FROM shown_restaurants s)
ORDER BY i.added_at DESC, i.id DESC;
