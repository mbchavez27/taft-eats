//go:build integration

package postgres

import (
	"errors"
	"fmt"
	"reflect"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/google/uuid"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/domain/restaurant"
	"github.com/mbchavez27/taft-eats/server/internal/testdb"
)

var errFull = errors.New("full")

func TestPosts(t *testing.T) {
	t.Parallel()
	ctx := t.Context()
	store, err := Open(ctx, testdb.Start(t))
	if err != nil {
		t.Fatal(err)
	}
	defer store.Close()

	ana, ben := SampleAccount{ID: uuid.New(), Name: "Ana R.", Email: "ana@example.com"}, SampleAccount{ID: uuid.New(), Name: "Ben C.", Email: "ben@example.com"}
	samples := Samples{Accounts: []SampleAccount{ana, ben}}
	for i := range 40 {
		samples.Restaurants = append(samples.Restaurants, app.Restaurant{ID: fmt.Sprintf("place-%d", i), Name: "Place", Cuisine: "Thai", PriceMin: 5, PriceMax: 5, Tags: []string{}})
	}
	samples.Restaurants[0].Menu = []app.MenuGroup{{Name: "Snacks", Items: []app.MenuItem{{Name: "Turon", Price: 25}}}}
	if err := store.AddSamples(ctx, samples); err != nil {
		t.Fatal(err)
	}
	now := time.Date(2026, 12, 28, 4, 0, 0, 0, time.UTC)
	yesterday, today := now.Add(-24*time.Hour), now.Add(-12*time.Hour)

	t.Run("a review replaces the earlier one", func(t *testing.T) {
		save := func(stars int, text string, at time.Time, mayAdd func(int) error) error {
			return store.SaveReview(ctx, app.NewReview{AuthorID: ben.ID.String(), RestaurantID: "place-0", Stars: stars, Text: text}, at, at.Add(-12*time.Hour), mayAdd)
		}
		if err := save(2, "Slow.", yesterday, func(int) error { return nil }); err != nil {
			t.Fatal(err)
		}
		// Changing one never asks whether there is room for a new one.
		if err := save(5, "Better now.", now, func(int) error { return errFull }); err != nil {
			t.Fatal(err)
		}
		reviews, err := store.ListReviews(ctx, "place-0")
		if err != nil || len(reviews) != 1 {
			t.Fatalf("got %+v, %v", reviews, err)
		}
		if got := reviews[0]; got.Stars != 5 || got.Text != "Better now." || got.Date != "2026-12-28" || got.Author != "Ben C." {
			t.Errorf("got %+v", got)
		}
		if place, err := store.FindRestaurant(ctx, "place-0"); err != nil || place.Stars != (app.StarCounts{1, 0, 0, 0, 0}) {
			t.Errorf("got %v, %v", place.Stars, err)
		}
		// It was new yesterday, so today still has all its room.
		err = store.SaveReview(ctx, app.NewReview{AuthorID: ben.ID.String(), RestaurantID: "place-1", Stars: 1, Text: "No."}, now, today, func(postedToday int) error {
			if postedToday != 0 {
				t.Errorf("counted %d", postedToday)
			}
			return errFull
		})
		if !errors.Is(err, errFull) {
			t.Errorf("got %v", err)
		}
		if reviews, err := store.ListReviews(ctx, "place-1"); err != nil || len(reviews) != 0 {
			t.Errorf("saved %+v anyway, %v", reviews, err)
		}
	})

	t.Run("forty reviews at once stop at the limit", func(t *testing.T) {
		var posted, refused atomic.Int32
		var posting sync.WaitGroup
		for i := range 40 {
			posting.Go(func() {
				err := store.SaveReview(ctx, app.NewReview{AuthorID: ana.ID.String(), RestaurantID: fmt.Sprintf("place-%d", i), Stars: 4, Text: "Good."}, now, today, func(postedToday int) error {
					if postedToday >= 25 {
						return errFull
					}
					return nil
				})
				switch {
				case err == nil:
					posted.Add(1)
				case errors.Is(err, errFull):
					refused.Add(1)
				default:
					t.Error(err)
				}
			})
		}
		posting.Wait()
		if posted.Load() != 25 || refused.Load() != 15 {
			t.Errorf("posted %d and refused %d", posted.Load(), refused.Load())
		}
	})

	t.Run("two people add the same new dish at once", func(t *testing.T) {
		var added, twins atomic.Int32
		var adding sync.WaitGroup
		for i := range 20 {
			person := []SampleAccount{ana, ben}[i%2].ID.String()
			adding.Go(func() {
				err := store.AddDish(ctx, person, "place-0", now, today, func(moment app.MenuMoment) (restaurant.Dish, error) {
					dish, mistakes := restaurant.ReadDish(restaurant.DishFields{Name: "Halo-halo", Price: "85", Group: "Sweets"}, moment.Menu)
					if len(mistakes) > 0 {
						return dish, app.MistakesError{Mistakes: mistakes}
					}
					return dish, nil
				})
				var form app.MistakesError
				switch {
				case err == nil:
					added.Add(1)
				case errors.As(err, &form):
					twins.Add(1)
				default:
					t.Error(err)
				}
			})
		}
		adding.Wait()
		if added.Load() != 1 || twins.Load() != 19 {
			t.Errorf("added %d and refused %d", added.Load(), twins.Load())
		}
	})

	t.Run("dishes go last, and belong to whoever added them", func(t *testing.T) {
		cat, err := store.AddAccount(ctx, "Cat", "cat@example.com", "hash")
		if err != nil {
			t.Fatal(err)
		}
		for i, dish := range []restaurant.Dish{{Group: "Snacks", Name: "Kwek-kwek", Price: 20, Description: "Quail eggs"}, {Group: "Drinks", Name: "Sago't gulaman", Price: 15}} {
			err := store.AddDish(ctx, cat, "place-0", now.Add(time.Duration(i)*time.Second), today, func(moment app.MenuMoment) (restaurant.Dish, error) {
				if moment.AddedToday != i || moment.IsClaimed {
					t.Errorf("got %+v", moment)
				}
				return dish, nil
			})
			if err != nil {
				t.Fatal(err)
			}
		}
		place, err := store.FindRestaurant(ctx, "place-0")
		if err != nil {
			t.Fatal(err)
		}
		want := []app.MenuGroup{
			{Name: "Snacks", Items: []app.MenuItem{{Name: "Turon", Price: 25}, {Name: "Kwek-kwek", Price: 20, Description: "Quail eggs"}}},
			{Name: "Sweets", Items: []app.MenuItem{{Name: "Halo-halo", Price: 85}}},
			{Name: "Drinks", Items: []app.MenuItem{{Name: "Sago't gulaman", Price: 15}}},
		}
		if !reflect.DeepEqual(place.Menu, want) {
			t.Errorf("got %+v", place.Menu)
		}
		dishes := []app.AddedDish{
			{RestaurantID: "place-0", Group: "Drinks", Item: app.MenuItem{Name: "Sago't gulaman", Price: 15}},
			{RestaurantID: "place-0", Group: "Snacks", Item: app.MenuItem{Name: "Kwek-kwek", Price: 20, Description: "Quail eggs"}},
		}
		if student, err := store.FindStudent(ctx, cat); err != nil || !reflect.DeepEqual(student.Dishes, dishes) {
			t.Errorf("got %+v, %v", student.Dishes, err)
		}
	})

	t.Run("sees that a place is claimed, and that one isn't there", func(t *testing.T) {
		if _, err := store.pool.Exec(ctx, "UPDATE restaurants SET is_claimed = true WHERE id = 'place-2'"); err != nil {
			t.Fatal(err)
		}
		err := store.AddDish(ctx, ana.ID.String(), "place-2", now, today, func(moment app.MenuMoment) (restaurant.Dish, error) {
			if !moment.IsClaimed {
				t.Error("missed that it is claimed")
			}
			return restaurant.Dish{}, app.ErrClaimed
		})
		if !errors.Is(err, app.ErrClaimed) {
			t.Errorf("got %v", err)
		}
		err = store.SaveReview(ctx, app.NewReview{AuthorID: ana.ID.String(), RestaurantID: "nope", Stars: 4, Text: "Good."}, now, today, func(int) error { return nil })
		if !errors.Is(err, app.ErrNotFound) {
			t.Errorf("got %v, want ErrNotFound", err)
		}
	})
}
