package postgres

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"github.com/mbchavez27/taft-eats/server/internal/postgres/db"
)

// CountPhotos says how many photos someone added since then.
func (s *Store) CountPhotos(ctx context.Context, accountID string, since time.Time) (int, error) {
	person, err := uuid.Parse(accountID)
	if err != nil {
		return 0, fmt.Errorf("count photos: %w", err)
	}
	return countPhotos(ctx, s.queries, person, since)
}

// AddPhoto writes down that a photo exists, when mayAdd agrees.
func (s *Store) AddPhoto(ctx context.Context, id, accountID string, now, since time.Time, mayAdd func(addedToday int) error) error {
	photo, photoErr := uuid.Parse(id)
	person, personErr := uuid.Parse(accountID)
	if err := errors.Join(photoErr, personErr); err != nil {
		return fmt.Errorf("add photo: %w", err)
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		queries := s.queries.WithTx(tx)
		if err := queries.LockAccount(ctx, person); err != nil {
			return fmt.Errorf("lock account: %w", err)
		}
		addedToday, err := countPhotos(ctx, queries, person, since)
		if err != nil {
			return err
		}
		if err := mayAdd(addedToday); err != nil {
			return err
		}
		if err := queries.AddPhoto(ctx, db.AddPhotoParams{ID: photo, AccountID: person, AddedAt: now}); err != nil {
			return fmt.Errorf("add photo: %w", err)
		}
		return nil
	})
}

// ForgetPhoto takes the oldest photo from before then that isn't part of a place. It stays when remove fails.
func (s *Store) ForgetPhoto(ctx context.Context, before time.Time, remove func(id string) error) (bool, error) {
	wasThere := false
	err := pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		id, err := s.queries.WithTx(tx).ForgetPhoto(ctx, before)
		if errors.Is(err, pgx.ErrNoRows) {
			return nil
		}
		if err != nil {
			return fmt.Errorf("forget photo: %w", err)
		}
		wasThere = true
		return remove(id.String())
	})
	return wasThere && err == nil, err
}

func countPhotos(ctx context.Context, queries *db.Queries, person uuid.UUID, since time.Time) (int, error) {
	count, err := queries.CountPhotos(ctx, db.CountPhotosParams{AccountID: person, Since: since})
	if err != nil {
		return 0, fmt.Errorf("count photos: %w", err)
	}
	return int(count), nil
}
