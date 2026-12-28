-- name: HasAnything :one
SELECT EXISTS (SELECT FROM restaurants) OR EXISTS (SELECT FROM accounts);

-- name: AddRestaurant :exec
INSERT INTO restaurants (id, name, cuisine, price_min, price_max, walk_minutes, latitude, longitude,
                         address, where_to_look, landmark_id, is_claimed, tags, created_at)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14);

-- name: AddOpeningHours :exec
INSERT INTO opening_hours (restaurant_id, weekday, opens, closes)
VALUES ($1, $2, sqlc.arg('opens')::text::time, sqlc.arg('closes')::text::time);

-- name: AddMenuGroup :one
INSERT INTO menu_groups (restaurant_id, name, position) VALUES ($1, $2, $3) RETURNING id;

-- name: AddMenuItem :exec
INSERT INTO menu_items (group_id, name, price, description, position) VALUES ($1, $2, $3, $4, $5);

-- name: AddRestaurantPhoto :exec
INSERT INTO restaurant_photos (restaurant_id, kind, position, photo) VALUES ($1, $2, $3, $4);

-- name: AddAccounts :copyfrom
INSERT INTO accounts (id, name, email, email_confirmed_at, bio) VALUES ($1, $2, $3, $4, $5);

-- name: AddReviews :copyfrom
INSERT INTO reviews (restaurant_id, author_id, stars, text, created_at) VALUES ($1, $2, $3, $4, $5);
