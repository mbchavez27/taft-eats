package postgres

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/postgres/db"
)

// RecentRestaurant is what whoever runs the site needs to judge a new place.
type RecentRestaurant struct {
	ID, Name string
	AddedAt  time.Time
	IsHidden bool
	// Whoever added it. Empty for the samples.
	AccountID, AccountName string
	IsBlocked              bool
}

// ListRecent gives the newest places first, also the ones nobody sees.
func (s *Store) ListRecent(ctx context.Context, most int) ([]RecentRestaurant, error) {
	rows, err := s.queries.ListNewestRestaurants(ctx, int32(most))
	if err != nil {
		return nil, fmt.Errorf("list newest restaurants: %w", err)
	}
	recent := make([]RecentRestaurant, len(rows))
	for i, row := range rows {
		recent[i] = RecentRestaurant{ID: row.ID, Name: row.Name, AddedAt: row.CreatedAt, IsHidden: row.IsHidden, IsBlocked: row.IsBlocked, AccountName: textOf(row.AccountName)}
		if row.AccountID != nil {
			recent[i].AccountID = row.AccountID.String()
		}
	}
	return recent, nil
}

// SetHidden hides a place from everyone or brings it back, and gives its name. app.ErrNotFound without such a place.
func (s *Store) SetHidden(ctx context.Context, restaurantID string, isHidden bool) (string, error) {
	name, err := s.queries.SetRestaurantHidden(ctx, db.SetRestaurantHiddenParams{ID: restaurantID, IsHidden: isHidden})
	return nameOr(name, err, "hide restaurant")
}

// SetBlocked keeps someone out and hides everything they posted, or undoes both. It gives their name, or
// app.ErrNotFound without such an account.
func (s *Store) SetBlocked(ctx context.Context, accountID string, isBlocked bool) (string, error) {
	id, err := uuid.Parse(accountID)
	if err != nil {
		return "", app.ErrNotFound
	}
	name, err := s.queries.SetAccountBlocked(ctx, db.SetAccountBlockedParams{ID: id, IsBlocked: isBlocked})
	return nameOr(name, err, "block account")
}

func nameOr(name string, err error, doing string) (string, error) {
	if errors.Is(err, pgx.ErrNoRows) {
		return "", app.ErrNotFound
	}
	if err != nil {
		return "", fmt.Errorf("%s: %w", doing, err)
	}
	return name, nil
}
