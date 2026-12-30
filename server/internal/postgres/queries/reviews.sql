-- name: RestaurantExists :one
SELECT EXISTS (SELECT FROM shown_restaurants WHERE id = $1);

-- name: ListReviewsOfRestaurant :many
-- The date is the day in Manila, wherever the server is. Changing a review makes it new again.
SELECT r.id, r.restaurant_id, r.author_id, a.name AS author, r.stars, r.text,
       to_char(coalesce(r.edited_at, r.created_at) AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD')::text AS date
FROM reviews r
JOIN accounts a ON a.id = r.author_id
WHERE r.restaurant_id = $1 AND a.blocked_at IS NULL
ORDER BY coalesce(r.edited_at, r.created_at) DESC, r.id;

-- name: ListReviewsOfStudent :many
SELECT r.id, r.restaurant_id, r.author_id, a.name AS author, r.stars, r.text,
       to_char(coalesce(r.edited_at, r.created_at) AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD')::text AS date
FROM reviews r
JOIN accounts a ON a.id = r.author_id
WHERE r.author_id = $1 AND r.restaurant_id IN (SELECT s.id FROM shown_restaurants s)
ORDER BY coalesce(r.edited_at, r.created_at) DESC, r.id;

-- name: FindStudent :one
SELECT id, name, bio, email, email_confirmed_at
FROM accounts
WHERE id = $1 AND blocked_at IS NULL;
