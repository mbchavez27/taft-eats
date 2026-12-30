-- +goose Up
CREATE TABLE accounts (
    -- In links and on everything they post, so it is random and tells nothing about them.
    id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name               text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 50),
    email              text NOT NULL CHECK (email <> ''),
    -- A school badge only counts once the email is really theirs.
    email_confirmed_at timestamptz,
    bio                text CHECK (char_length(bio) BETWEEN 1 AND 150),
    created_at         timestamptz NOT NULL DEFAULT now()
);

-- The same email is always the same person, however they type it.
CREATE UNIQUE INDEX accounts_email ON accounts (lower(email));

CREATE TABLE restaurants (
    -- Readable, such as "kanto-kusina", and never changes, so links keep working.
    id            text PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name          text NOT NULL CHECK (name <> ''),
    cuisine       text NOT NULL CHECK (cuisine <> ''),
    -- Typical spend per person, in whole pesos.
    price_min     integer NOT NULL CHECK (price_min BETWEEN 5 AND 10000),
    price_max     integer NOT NULL CHECK (price_max BETWEEN 5 AND 10000),
    walk_minutes  integer NOT NULL CHECK (walk_minutes >= 0),
    latitude      double precision NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude     double precision NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    address       text CHECK (address <> ''),
    -- What a map can't tell, such as the floor or the stall.
    where_to_look text CHECK (where_to_look <> ''),
    -- The building it is inside.
    landmark_id   text REFERENCES landmarks (id),
    -- Whether the owner looks after the page. Until then, students add to the menu.
    is_claimed    boolean NOT NULL DEFAULT false,
    -- Short facts, most useful first.
    tags          text[] NOT NULL DEFAULT '{}',
    created_at    timestamptz NOT NULL DEFAULT now(),
    CHECK (price_min <= price_max)
);

-- Without a row, a place stays closed that day.
CREATE TABLE opening_hours (
    restaurant_id text NOT NULL REFERENCES restaurants (id) ON DELETE CASCADE,
    -- Monday is 0.
    weekday       smallint NOT NULL CHECK (weekday BETWEEN 0 AND 6),
    opens         time NOT NULL,
    -- At or before the opening time means the next day.
    closes        time NOT NULL,
    PRIMARY KEY (restaurant_id, weekday)
);

CREATE TABLE menu_groups (
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    restaurant_id text NOT NULL REFERENCES restaurants (id) ON DELETE CASCADE,
    name          text NOT NULL CHECK (name <> ''),
    position      integer NOT NULL
);
CREATE UNIQUE INDEX menu_groups_name ON menu_groups (restaurant_id, lower(name));

CREATE TABLE menu_items (
    id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    group_id    bigint NOT NULL REFERENCES menu_groups (id) ON DELETE CASCADE,
    name        text NOT NULL CHECK (name <> ''),
    price       integer NOT NULL CHECK (price BETWEEN 5 AND 10000),
    description text CHECK (description <> ''),
    position    integer NOT NULL
);
CREATE UNIQUE INDEX menu_items_name ON menu_items (group_id, lower(name));

CREATE TABLE restaurant_photos (
    restaurant_id text NOT NULL REFERENCES restaurants (id) ON DELETE CASCADE,
    kind          text NOT NULL CHECK (kind IN ('place', 'menu')),
    position      integer NOT NULL,
    -- The start of its address, before the size.
    photo         text NOT NULL CHECK (photo <> ''),
    PRIMARY KEY (restaurant_id, kind, position)
);

CREATE TABLE reviews (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id text NOT NULL REFERENCES restaurants (id) ON DELETE CASCADE,
    author_id     uuid NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
    stars         smallint NOT NULL CHECK (stars BETWEEN 1 AND 5),
    text          text NOT NULL CHECK (char_length(text) BETWEEN 1 AND 500),
    created_at    timestamptz NOT NULL DEFAULT now(),
    -- One per person. The index also finds the reviews of a place.
    UNIQUE (restaurant_id, author_id)
);
CREATE INDEX reviews_author ON reviews (author_id);

-- +goose Down
DROP TABLE reviews;
DROP TABLE restaurant_photos;
DROP TABLE menu_items;
DROP TABLE menu_groups;
DROP TABLE opening_hours;
DROP TABLE restaurants;
DROP TABLE accounts;
