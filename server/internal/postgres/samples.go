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

// ErrNotEmpty means that the database already has places.
var ErrNotEmpty = errors.New("the database already has places")

// Samples is made-up data for developing.
type Samples struct {
	// The stars come from the reviews, so the ones in here are ignored.
	Restaurants []app.Restaurant
	Accounts    []SampleAccount
	Reviews     []SampleReview
}

// SampleAccount is a made-up person, whose email counts as confirmed.
type SampleAccount struct {
	ID    uuid.UUID
	Name  string
	Email string
	Bio   string
}

// SampleReview is what a made-up person wrote.
type SampleReview struct {
	RestaurantID string
	AuthorID     uuid.UUID
	Stars        int
	Text         string
	WrittenAt    time.Time
}

// AddSamples adds everything or nothing. It never touches a database with real places in it, and gives ErrNotEmpty instead.
func (s *Store) AddSamples(ctx context.Context, samples Samples) error {
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		queries := s.queries.WithTx(tx)
		hasRestaurants, err := queries.HasRestaurants(ctx)
		if err != nil {
			return err
		}
		if hasRestaurants {
			return ErrNotEmpty
		}
		now := time.Now()
		for i, restaurant := range samples.Restaurants {
			// Places show in the order they were added.
			addedAt := now.Add(time.Duration(i-len(samples.Restaurants)) * time.Second)
			if err := addRestaurant(ctx, queries, restaurant, nil, addedAt); err != nil {
				return fmt.Errorf("add %s: %w", restaurant.ID, err)
			}
		}
		return addReviews(ctx, queries, samples, now)
	})
}

// addRestaurant saves a place with everything in it. Nobody added a sample.
func addRestaurant(ctx context.Context, queries *db.Queries, r app.Restaurant, addedBy *uuid.UUID, addedAt time.Time) error {
	err := queries.AddRestaurant(ctx, db.AddRestaurantParams{
		ID:          r.ID,
		Name:        r.Name,
		Cuisine:     r.Cuisine,
		PriceMin:    int32(r.PriceMin),
		PriceMax:    int32(r.PriceMax),
		WalkMinutes: int32(r.WalkMinutes),
		Latitude:    r.Latitude,
		Longitude:   r.Longitude,
		Address:     nullable(r.Address),
		WhereToLook: nullable(r.WhereToLook),
		LandmarkID:  nullable(r.LandmarkID),
		IsClaimed:   r.IsClaimed,
		Tags:        append([]string{}, r.Tags...),
		CreatedAt:   addedAt,
		AddedBy:     addedBy,
	})
	if err != nil {
		return err
	}
	for weekday, day := range r.Hours {
		if day == nil {
			continue
		}
		hours := db.AddOpeningHoursParams{RestaurantID: r.ID, Weekday: int16(weekday), Opens: day.Opens, Closes: day.Closes}
		if err := queries.AddOpeningHours(ctx, hours); err != nil {
			return err
		}
	}
	if err := addMenu(ctx, queries, r); err != nil {
		return err
	}
	for kind, photos := range map[string][]app.Photo{placePhoto: r.Photos, menuPhoto: r.MenuPhotos} {
		for i, photo := range photos {
			row := db.AddRestaurantPhotoParams{RestaurantID: r.ID, Kind: kind, Position: int32(i), Photo: nullable(photo.Sample)}
			if photo.ID != "" {
				id, err := uuid.Parse(photo.ID)
				if err != nil {
					return fmt.Errorf("read a photo: %w", err)
				}
				row.PhotoID = &id
			}
			if err := queries.AddRestaurantPhoto(ctx, row); err != nil {
				return err
			}
		}
	}
	return nil
}

func addMenu(ctx context.Context, queries *db.Queries, r app.Restaurant) error {
	for i, group := range r.Menu {
		groupID, err := queries.AddMenuGroup(ctx, db.AddMenuGroupParams{RestaurantID: r.ID, Name: group.Name, Position: int32(i)})
		if err != nil {
			return err
		}
		for j, item := range group.Items {
			err := queries.AddMenuItem(ctx, db.AddMenuItemParams{
				GroupID: groupID, Name: item.Name, Price: int32(item.Price), Description: nullable(item.Description), Position: int32(j),
			})
			if err != nil {
				return err
			}
		}
	}
	return nil
}

func addReviews(ctx context.Context, queries *db.Queries, samples Samples, now time.Time) error {
	accounts := make([]db.AddAccountsParams, len(samples.Accounts))
	for i, person := range samples.Accounts {
		accounts[i] = db.AddAccountsParams{ID: person.ID, Name: person.Name, Email: person.Email, EmailConfirmedAt: &now, Bio: nullable(person.Bio)}
	}
	if _, err := queries.AddAccounts(ctx, accounts); err != nil {
		return fmt.Errorf("add accounts: %w", err)
	}
	reviews := make([]db.AddReviewsParams, len(samples.Reviews))
	for i, review := range samples.Reviews {
		reviews[i] = db.AddReviewsParams{
			RestaurantID: review.RestaurantID, AuthorID: review.AuthorID, Stars: int16(review.Stars), Text: review.Text, CreatedAt: review.WrittenAt,
		}
	}
	if _, err := queries.AddReviews(ctx, reviews); err != nil {
		return fmt.Errorf("add reviews: %w", err)
	}
	return nil
}

// nullable turns an empty text into nothing.
func nullable(text string) *string {
	if text == "" {
		return nil
	}
	return &text
}
