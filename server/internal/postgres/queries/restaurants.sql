-- name: ListRestaurants :many
-- Like the ones below, for one place, or for every place without an id.
SELECT id, name, cuisine, price_min, price_max, walk_minutes, latitude, longitude,
       address, where_to_look, landmark_id, is_claimed, tags
FROM restaurants
WHERE sqlc.narg('id')::text IS NULL OR id = sqlc.narg('id')
ORDER BY created_at, id;

-- name: ListOpeningHours :many
SELECT restaurant_id, weekday, to_char(opens, 'HH24:MI')::text AS opens, to_char(closes, 'HH24:MI')::text AS closes
FROM opening_hours
WHERE sqlc.narg('restaurant_id')::text IS NULL OR restaurant_id = sqlc.narg('restaurant_id');

-- name: ListDishes :many
SELECT g.restaurant_id, g.id AS group_id, g.name AS group_name, i.name, i.price, i.description
FROM menu_groups g
JOIN menu_items i ON i.group_id = g.id
WHERE sqlc.narg('restaurant_id')::text IS NULL OR g.restaurant_id = sqlc.narg('restaurant_id')
ORDER BY g.restaurant_id, g.position, g.id, i.position, i.id;

-- name: ListPhotos :many
SELECT restaurant_id, kind, photo
FROM restaurant_photos
WHERE sqlc.narg('restaurant_id')::text IS NULL OR restaurant_id = sqlc.narg('restaurant_id')
ORDER BY restaurant_id, kind, position;

-- name: ListRatings :many
SELECT restaurant_id, stars, count(*) AS reviews
FROM reviews
WHERE sqlc.narg('restaurant_id')::text IS NULL OR restaurant_id = sqlc.narg('restaurant_id')
GROUP BY restaurant_id, stars;
