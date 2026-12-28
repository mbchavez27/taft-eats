-- +goose Up
-- One row for every photo that people added. The files are kept somewhere else, under this id.
CREATE TABLE photos (
    id       uuid PRIMARY KEY,
    added_by uuid REFERENCES accounts (id) ON DELETE SET NULL,
    added_at timestamptz NOT NULL
);
-- Finds how many someone added today.
CREATE INDEX photos_added ON photos (added_by, added_at);
-- Finds the oldest ones, to throw away what nobody used.
CREATE INDEX photos_age ON photos (added_at);

-- Nothing for the samples, which are files of the client. A photo of a place can't be removed by accident.
ALTER TABLE restaurant_photos ADD COLUMN photo_id uuid UNIQUE REFERENCES photos (id);

-- +goose Down
ALTER TABLE restaurant_photos DROP COLUMN photo_id;
DROP TABLE photos;
