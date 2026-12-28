// Package postgres saves and finds everything in the database.
package postgres

import (
	"context"
	"embed"
	"fmt"
	"io/fs"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jackc/pgx/v5/stdlib"
	"github.com/pressly/goose/v3"
	"github.com/pressly/goose/v3/lock"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/postgres/db"
)

//go:generate go run github.com/sqlc-dev/sqlc/cmd/sqlc@v1.32.0 generate --file ../../sqlc.yaml

//go:embed migrations/*.sql
var migrationFiles embed.FS

// Store is the database. Safe to use from many requests at once.
type Store struct {
	pool    *pgxpool.Pool
	queries *db.Queries
}

// Open connects, and brings the tables up to date. Close it when done.
func Open(ctx context.Context, url string) (*Store, error) {
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		return nil, fmt.Errorf("connect to the database: %w", err)
	}
	if err := migrate(ctx, pool); err != nil {
		pool.Close()
		return nil, fmt.Errorf("update the tables: %w", err)
	}
	return &Store{pool: pool, queries: db.New(pool)}, nil
}

// Close waits for running queries, then disconnects.
func (s *Store) Close() { s.pool.Close() }

// Ping says whether the database answers.
func (s *Store) Ping(ctx context.Context) error { return s.pool.Ping(ctx) }

// migrate only applies what is new. The lock makes a second server wait for the first.
func migrate(ctx context.Context, pool *pgxpool.Pool) (err error) {
	files, err := fs.Sub(migrationFiles, "migrations")
	if err != nil {
		return err
	}
	locker, err := lock.NewPostgresSessionLocker()
	if err != nil {
		return err
	}
	connection := stdlib.OpenDBFromPool(pool)
	defer func() {
		if closeErr := connection.Close(); err == nil {
			err = closeErr
		}
	}()
	provider, err := goose.NewProvider(goose.DialectPostgres, connection, files, goose.WithSessionLocker(locker))
	if err != nil {
		return err
	}
	_, err = provider.Up(ctx)
	return err
}

// ListLandmarks gives every landmark, in the order people see them.
func (s *Store) ListLandmarks(ctx context.Context) ([]app.Landmark, error) {
	rows, err := s.queries.ListLandmarks(ctx)
	if err != nil {
		return nil, fmt.Errorf("list landmarks: %w", err)
	}
	landmarks := make([]app.Landmark, len(rows))
	for i, row := range rows {
		landmarks[i] = app.Landmark(row)
	}
	return landmarks, nil
}
