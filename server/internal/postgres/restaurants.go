package postgres

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/postgres/db"
)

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

// ListRestaurants gives every place, the first one added first.
func (s *Store) ListRestaurants(ctx context.Context) ([]app.Restaurant, error) {
	restaurants, err := s.loadRestaurants(ctx, nil)
	if err != nil {
		return nil, fmt.Errorf("list restaurants: %w", err)
	}
	return restaurants, nil
}

// FindRestaurant gives one place, or app.ErrNotFound.
func (s *Store) FindRestaurant(ctx context.Context, id string) (app.Restaurant, error) {
	restaurants, err := s.loadRestaurants(ctx, &id)
	if err != nil {
		return app.Restaurant{}, fmt.Errorf("find restaurant: %w", err)
	}
	if len(restaurants) == 0 {
		return app.Restaurant{}, app.ErrNotFound
	}
	return restaurants[0], nil
}

// loadRestaurants takes one query for every table, however many places there are. Without an id it loads them all.
func (s *Store) loadRestaurants(ctx context.Context, id *string) ([]app.Restaurant, error) {
	var restaurants []app.Restaurant
	// Every query sees the same moment, so a place is never half there.
	moment := pgx.TxOptions{IsoLevel: pgx.RepeatableRead, AccessMode: pgx.ReadOnly}
	err := pgx.BeginTxFunc(ctx, s.pool, moment, func(tx pgx.Tx) error {
		queries := s.queries.WithTx(tx)
		rows, err := queries.ListRestaurants(ctx, id)
		if err != nil {
			return err
		}
		restaurants = make([]app.Restaurant, len(rows))
		byID := make(map[string]*app.Restaurant, len(rows))
		for i, row := range rows {
			restaurants[i] = restaurantFrom(row)
			byID[row.ID] = &restaurants[i]
		}
		return addDetails(ctx, queries, id, byID)
	})
	return restaurants, err
}

func restaurantFrom(row db.ListRestaurantsRow) app.Restaurant {
	return app.Restaurant{
		ID:          row.ID,
		Name:        row.Name,
		Cuisine:     row.Cuisine,
		PriceMin:    int(row.PriceMin),
		PriceMax:    int(row.PriceMax),
		WalkMinutes: int(row.WalkMinutes),
		Latitude:    row.Latitude,
		Longitude:   row.Longitude,
		Address:     textOf(row.Address),
		WhereToLook: textOf(row.WhereToLook),
		LandmarkID:  textOf(row.LandmarkID),
		IsClaimed:   row.IsClaimed,
		Tags:        row.Tags,
	}
}

// addDetails fills in what other tables know. Every query only gives places that people may see, at the same moment, so every id is in the map.
func addDetails(ctx context.Context, queries *db.Queries, id *string, byID map[string]*app.Restaurant) error {
	hours, err := queries.ListOpeningHours(ctx, id)
	if err != nil {
		return err
	}
	for _, day := range hours {
		byID[day.RestaurantID].Hours[day.Weekday] = &app.DayHours{Opens: day.Opens, Closes: day.Closes}
	}

	dishes, err := queries.ListDishes(ctx, id)
	if err != nil {
		return err
	}
	var lastGroup int64
	for _, dish := range dishes {
		restaurant := byID[dish.RestaurantID]
		// They come sorted by group.
		if dish.GroupID != lastGroup {
			restaurant.Menu = append(restaurant.Menu, app.MenuGroup{Name: dish.GroupName})
			lastGroup = dish.GroupID
		}
		group := &restaurant.Menu[len(restaurant.Menu)-1]
		group.Items = append(group.Items, app.MenuItem{Name: dish.Name, Price: int(dish.Price), Description: textOf(dish.Description)})
	}

	photos, err := queries.ListPhotos(ctx, id)
	if err != nil {
		return err
	}
	for _, photo := range photos {
		restaurant := byID[photo.RestaurantID]
		if photo.Kind == menuPhoto {
			restaurant.MenuPhotos = append(restaurant.MenuPhotos, photoFrom(photo))
		} else {
			restaurant.Photos = append(restaurant.Photos, photoFrom(photo))
		}
	}

	ratings, err := queries.ListRatings(ctx, id)
	if err != nil {
		return err
	}
	for _, rating := range ratings {
		byID[rating.RestaurantID].Stars.Add(int(rating.Stars), int(rating.Reviews))
	}
	return nil
}

// The kinds of photos, as the database knows them.
const (
	placePhoto = "place"
	menuPhoto  = "menu"
)

func photoFrom(row db.ListPhotosRow) app.Photo {
	if row.PhotoID == nil {
		return app.Photo{Sample: textOf(row.Photo)}
	}
	return app.Photo{ID: row.PhotoID.String()}
}

// textOf turns nothing into an empty text.
func textOf(text *string) string {
	if text == nil {
		return ""
	}
	return *text
}
