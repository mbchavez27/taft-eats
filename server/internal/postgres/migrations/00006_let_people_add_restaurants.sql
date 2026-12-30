-- +goose Up
ALTER TABLE restaurants
    -- Nobody for the samples.
    ADD COLUMN added_by  uuid REFERENCES accounts (id) ON DELETE SET NULL,
    -- Since when nobody sees it. Never deleted, so a mistake can be undone.
    ADD COLUMN hidden_at timestamptz;
-- Finds what someone added, and how much of it today.
CREATE INDEX restaurants_added ON restaurants (added_by, created_at) WHERE added_by IS NOT NULL;

-- Since when someone can't sign in, and nobody sees what they posted.
ALTER TABLE accounts ADD COLUMN blocked_at timestamptz;

-- The places that people may see. Everything that reads a place for people must go through this.
CREATE VIEW shown_restaurants AS
SELECT r.id
FROM restaurants r
LEFT JOIN accounts a ON a.id = r.added_by
WHERE r.hidden_at IS NULL AND a.blocked_at IS NULL;

-- Either a file of the client, for the samples, or a photo that someone added.
ALTER TABLE restaurant_photos
    ALTER COLUMN photo DROP NOT NULL,
    ADD CONSTRAINT restaurant_photos_source CHECK (num_nonnulls(photo, photo_id) = 1);

-- +goose Down
DELETE FROM restaurant_photos WHERE photo IS NULL;
ALTER TABLE restaurant_photos DROP CONSTRAINT restaurant_photos_source, ALTER COLUMN photo SET NOT NULL;
DROP VIEW shown_restaurants;
ALTER TABLE accounts DROP COLUMN blocked_at;
ALTER TABLE restaurants DROP COLUMN added_by, DROP COLUMN hidden_at;
