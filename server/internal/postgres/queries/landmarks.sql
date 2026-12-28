-- name: ListLandmarks :many
SELECT id, name, full_name, kind, is_campus, latitude, longitude
FROM landmarks
ORDER BY position;
