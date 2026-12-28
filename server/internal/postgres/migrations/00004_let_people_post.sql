-- +goose Up
ALTER TABLE menu_items
    -- Nobody for the ones that came with the place.
    ADD COLUMN added_by uuid REFERENCES accounts (id) ON DELETE SET NULL,
    ADD COLUMN added_at timestamptz NOT NULL DEFAULT now();
-- Finds what someone added, and how much of it today.
CREATE INDEX menu_items_added ON menu_items (added_by, added_at) WHERE added_by IS NOT NULL;

-- The first time stays in created_at, so changing an old review doesn't count as a new one.
ALTER TABLE reviews ADD COLUMN edited_at timestamptz;
DROP INDEX reviews_author;
CREATE INDEX reviews_author ON reviews (author_id, created_at);

-- +goose Down
DROP INDEX reviews_author;
CREATE INDEX reviews_author ON reviews (author_id);
ALTER TABLE reviews DROP COLUMN edited_at;
ALTER TABLE menu_items DROP COLUMN added_by, DROP COLUMN added_at;
