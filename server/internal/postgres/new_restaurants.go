package postgres

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/domain/restaurant"
	"github.com/mbchavez27/taft-eats/server/internal/postgres/db"
)

// AddRestaurant saves what is decided with everything in it, or nothing at all.
func (s *Store) AddRestaurant(ctx context.Context, accountID string, now, since time.Time, decide func(app.NewRestaurantMoment) (app.Restaurant, error)) error {
	person, err := uuid.Parse(accountID)
	if err != nil {
		return fmt.Errorf("add restaurant: %w", err)
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		queries := s.queries.WithTx(tx)
		if err := queries.LockAccount(ctx, person); err != nil {
			return fmt.Errorf("lock account: %w", err)
		}
		if err := queries.LockNewRestaurants(ctx); err != nil {
			return fmt.Errorf("lock new restaurants: %w", err)
		}
		moment, err := newRestaurantMoment(ctx, queries, person, since)
		if err != nil {
			return err
		}
		place, err := decide(moment)
		if err != nil {
			return err
		}
		if err := addRestaurant(ctx, queries, place, &person, now); err != nil {
			return fmt.Errorf("add restaurant: %w", err)
		}
		return nil
	})
}

func newRestaurantMoment(ctx context.Context, queries *db.Queries, person uuid.UUID, since time.Time) (app.NewRestaurantMoment, error) {
	var moment app.NewRestaurantMoment
	addedToday, err := queries.CountNewRestaurants(ctx, db.CountNewRestaurantsParams{AccountID: person, Since: since})
	if err != nil {
		return moment, fmt.Errorf("count new restaurants: %w", err)
	}
	places, err := queries.ListPlaces(ctx)
	if err != nil {
		return moment, fmt.Errorf("list places: %w", err)
	}
	landmarks, err := queries.ListLandmarks(ctx)
	if err != nil {
		return moment, fmt.Errorf("list landmarks: %w", err)
	}
	photos, err := queries.ListFreePhotos(ctx, person)
	if err != nil {
		return moment, fmt.Errorf("list free photos: %w", err)
	}

	moment.AddedToday = int(addedToday)
	for _, place := range places {
		moment.Places = append(moment.Places, restaurant.Place{
			ID: place.ID, Name: place.Name, Cuisine: place.Cuisine, LandmarkID: textOf(place.LandmarkID),
			Location: restaurant.Location{Latitude: place.Latitude, Longitude: place.Longitude}, IsHidden: place.IsHidden,
		})
	}
	for _, landmark := range landmarks {
		moment.Landmarks = append(moment.Landmarks, app.Landmark(landmark))
	}
	for _, photo := range photos {
		moment.FreePhotos = append(moment.FreePhotos, photo.String())
	}
	return moment, nil
}
