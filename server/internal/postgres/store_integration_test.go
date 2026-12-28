//go:build integration

package postgres

import (
	"context"
	"errors"
	"fmt"
	"reflect"
	"sync"
	"testing"
	"time"

	"github.com/google/uuid"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/testdb"
)

func TestStore(t *testing.T) {
	t.Parallel()
	url := testdb.Start(t)

	// Servers that start at the same moment must not apply a migration twice.
	var starting sync.WaitGroup
	for range 3 {
		starting.Go(func() {
			store, err := Open(context.Background(), url)
			if err != nil {
				t.Error(err)
				return
			}
			store.Close()
		})
	}
	starting.Wait()

	store, err := Open(t.Context(), url)
	if err != nil {
		t.Fatal(err)
	}
	defer store.Close()

	landmarks, err := store.ListLandmarks(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	if len(landmarks) != 8 {
		t.Fatalf("got %d landmarks, want 8", len(landmarks))
	}
	if landmarks[0].ID != "university-mall" || landmarks[7].ID != "st-scholastica" {
		t.Errorf("wrong order: %v", landmarks)
	}
	if campus := landmarks[5]; campus.ID != "dlsu" || !campus.IsCampus || campus.Latitude != 14.5648 || campus.Longitude != 120.9932 {
		t.Errorf("wrong campus: %+v", campus)
	}
}

func TestReading(t *testing.T) {
	t.Parallel()
	store, err := Open(t.Context(), testdb.Start(t))
	if err != nil {
		t.Fatal(err)
	}
	defer store.Close()

	ana := SampleAccount{ID: uuid.New(), Name: "Ana R.", Email: "ana@dlsu.edu.ph", Bio: "Silog fan"}
	ben := SampleAccount{ID: uuid.New(), Name: "Ben C.", Email: "ben@example.com"}
	full := app.Restaurant{
		ID: "kanto-kusina", Name: "Kanto Kusina", Cuisine: "Filipino", PriceMin: 60, PriceMax: 120, WalkMinutes: 3, Latitude: 14.5667, Longitude: 120.9924,
		Address: "Agno St", WhereToLook: "Stall 12", LandmarkID: "agno", IsClaimed: true, Tags: []string{"Student meals", "Aircon"},
		// Sunday is open past midnight.
		Hours: [7]*app.DayHours{{Opens: "07:00", Closes: "21:00"}, nil, nil, nil, nil, nil, {Opens: "18:00", Closes: "02:00"}},
		Menu: []app.MenuGroup{
			{Name: "Rice meals", Items: []app.MenuItem{{Name: "Tapsilog", Price: 85}, {Name: "Laing", Price: 65, Description: "Taro leaves"}}},
			{Name: "Drinks", Items: []app.MenuItem{{Name: "Iced tea", Price: 25}}},
		},
		Photos: []app.Photo{{Sample: "front"}, {Sample: "inside"}}, MenuPhotos: []app.Photo{{Sample: "board"}, {Sample: "board"}},
	}
	empty := app.Restaurant{ID: "a-new-place", Name: "A new place", Cuisine: "Thai", PriceMin: 5, PriceMax: 5, Tags: []string{}}
	samples := Samples{
		Restaurants: []app.Restaurant{full, empty},
		Accounts:    []SampleAccount{ana, ben},
		Reviews: []SampleReview{
			{RestaurantID: full.ID, AuthorID: ana.ID, Stars: 5, Text: "Sulit.", WrittenAt: time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC)},
			// Already the next day in Manila.
			{RestaurantID: full.ID, AuthorID: ben.ID, Stars: 4, Text: "Crowded.", WrittenAt: time.Date(2026, 12, 7, 17, 0, 0, 0, time.UTC)},
		},
	}
	if err := store.AddSamples(t.Context(), samples); err != nil {
		t.Fatal(err)
	}
	if err := store.AddSamples(t.Context(), samples); !errors.Is(err, ErrNotEmpty) {
		t.Errorf("got %v, want ErrNotEmpty", err)
	}

	full.Stars = app.StarCounts{1, 1, 0, 0, 0}
	restaurants, err := store.ListRestaurants(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	if want := []app.Restaurant{full, empty}; !reflect.DeepEqual(restaurants, want) {
		t.Errorf("got  %+v\nwant %+v", restaurants, want)
	}
	if one, err := store.FindRestaurant(t.Context(), full.ID); err != nil || !reflect.DeepEqual(one, full) {
		t.Errorf("got %+v, %v", one, err)
	}

	reviews, err := store.ListReviews(t.Context(), full.ID)
	if err != nil || len(reviews) != 2 {
		t.Fatalf("got %v, %v", reviews, err)
	}
	if newest := reviews[0]; newest.Author != "Ben C." || newest.AuthorID != ben.ID.String() || newest.Date != "2026-12-08" || newest.Stars != 4 {
		t.Errorf("wrong newest review: %+v", newest)
	}
	if none, err := store.ListReviews(t.Context(), empty.ID); err != nil || len(none) != 0 {
		t.Errorf("got %v, %v", none, err)
	}

	student, err := store.FindStudent(t.Context(), ana.ID.String())
	if err != nil || student.Name != "Ana R." || student.Bio != "Silog fan" || student.School != "DLSU" || len(student.Reviews) != 1 {
		t.Errorf("got %+v, %v", student, err)
	}
	// Nobody may see a badge that isn't proven.
	if _, err := store.pool.Exec(t.Context(), "UPDATE accounts SET email_confirmed_at = NULL"); err != nil {
		t.Fatal(err)
	}
	if student, err = store.FindStudent(t.Context(), ana.ID.String()); err != nil || student.School != "" {
		t.Errorf("got %+v, %v", student, err)
	}
	if err := missing(t.Context(), store); err != nil {
		t.Error(err)
	}
}

// missing checks that whatever isn't there says so.
func missing(ctx context.Context, store *Store) error {
	_, restaurantErr := store.FindRestaurant(ctx, "nope")
	_, reviewsErr := store.ListReviews(ctx, "nope")
	_, strangerErr := store.FindStudent(ctx, uuid.NewString())
	_, wrongIDErr := store.FindStudent(ctx, "nobody")
	for name, err := range map[string]error{"restaurant": restaurantErr, "reviews": reviewsErr, "stranger": strangerErr, "wrong id": wrongIDErr} {
		if !errors.Is(err, app.ErrNotFound) {
			return fmt.Errorf("%s: got %w, want ErrNotFound", name, err)
		}
	}
	return nil
}

func TestOpenFailsWithoutDatabase(t *testing.T) {
	if _, err := Open(t.Context(), "postgres://nobody@127.0.0.1:1/nothing?connect_timeout=2"); err == nil {
		t.Error("expected an error")
	}
}
