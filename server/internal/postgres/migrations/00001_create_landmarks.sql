-- +goose Up
CREATE TABLE landmarks (
    id         text PRIMARY KEY,
    -- Short, so five fit on one line. Part of the full name.
    name       text NOT NULL CHECK (name <> ''),
    full_name  text NOT NULL CHECK (full_name <> ''),
    -- A building has food inside it. A school has food near it.
    kind       text NOT NULL CHECK (kind IN ('building', 'school')),
    is_campus  boolean NOT NULL DEFAULT false,
    latitude   double precision NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude  double precision NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    -- The order people see them in.
    position   integer NOT NULL UNIQUE,
    CHECK (strpos(full_name, name) > 0)
);

-- Every walk is measured from the campus, so there can only be one.
CREATE UNIQUE INDEX landmarks_one_campus ON landmarks (is_campus) WHERE is_campus;

INSERT INTO landmarks (id, name, full_name, kind, is_campus, latitude, longitude, position) VALUES
    ('university-mall', 'UMall',             'UMall, University Mall',      'building', false, 14.5645, 120.994,  1),
    ('sm-green',        'SM Green',          'SM Green Taft',               'building', false, 14.5678, 120.9934, 2),
    ('agno',            'Agno',              'Agno Food Court',             'building', false, 14.5676, 120.991,  3),
    ('egi-taft',        'EGI Taft',          'EGI Taft Tower',              'building', false, 14.5602, 120.9948, 4),
    ('one-archers',     'One Archers''',     'One Archers'' Place',         'building', false, 14.563,  120.9938, 5),
    ('dlsu',            'DLSU',              'DLSU, De La Salle University', 'school',  true,  14.5648, 120.9932, 6),
    ('benilde',         'Benilde',           'College of Saint Benilde',    'school',   false, 14.5634, 120.9952, 7),
    ('st-scholastica',  'St. Scholastica''s', 'St. Scholastica''s College', 'school',   false, 14.5605, 120.9962, 8);

-- +goose Down
DROP TABLE landmarks;
