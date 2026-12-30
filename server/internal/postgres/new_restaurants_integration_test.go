//go:build integration

package postgres

import (
	"context"
	"errors"
	"fmt"
	"reflect"
	"slices"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/google/uuid"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/domain/restaurant"
	"github.com/mbchavez27/taft-eats/server/internal/testdb"
)

// people lets anyone in whose token is their id, because signing in has its own tests.
type people struct{}

func (people) Whose(_ context.Context, token string) (app.Account, error) {
	return app.Account{ID: token}, nil
}

// site has two people and one sample place. Its clock says noon in Manila tomorrow, after everything in the samples.
type site struct {
	store    *Store
	posting  *app.Posting
	ana, ben string
	now      time.Time
}

func openSite(t *testing.T) site {
	t.Helper()
	store, err := Open(t.Context(), testdb.Start(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(store.Close)
	ana, ben := SampleAccount{ID: uuid.New(), Name: "Ana R.", Email: "ana@example.com"}, SampleAccount{ID: uuid.New(), Name: "Ben C.", Email: "ben@example.com"}
	sample := app.Restaurant{
		ID: "sample", Name: "Sample", Cuisine: "Thai", PriceMin: 5, PriceMax: 5, Tags: []string{},
		Menu: []app.MenuGroup{{Name: "Snacks", Items: []app.MenuItem{{Name: "Turon", Price: 25}}}},
	}
	if err := store.AddSamples(t.Context(), Samples{Accounts: []SampleAccount{ana, ben}, Restaurants: []app.Restaurant{sample}}); err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC().Truncate(24 * time.Hour).Add(28 * time.Hour)
	return site{store: store, posting: app.NewPosting(store, people{}, func() time.Time { return now }), ana: ana.ID.String(), ben: ben.ID.String(), now: now}
}

func (s site) photo(t *testing.T, person string) string {
	t.Helper()
	id := uuid.NewString()
	if err := s.store.AddPhoto(t.Context(), id, person, s.now, s.now.Add(-time.Hour), func(int) error { return nil }); err != nil {
		t.Fatal(err)
	}
	return id
}

// place is one that is fine, inside Agno, with photos of its own.
func (s site) place(t *testing.T, person, name string) restaurant.NewFields {
	t.Helper()
	return restaurant.NewFields{
		Name: name, Cuisine: "thai", Photos: []string{s.photo(t, person)}, MenuPhotos: []string{s.photo(t, person)}, Cheapest: "80", Priciest: "120",
		Dishes:     []restaurant.DishFields{{Name: "Lomi", Group: "Noodles", Price: "85"}},
		Hours:      restaurant.HoursFields{IsSame: true, Opens: "18:00", Closes: "02:00", Days: [7]restaurant.DayFields{{IsOpen: true}}},
		BuildingID: "agno", WhereToLook: "Stall 3", Pin: &restaurant.Location{Latitude: 14.5677, Longitude: 120.9911},
	}
}

func (s site) add(t *testing.T, person, name string) app.Restaurant {
	t.Helper()
	added, err := s.posting.AddRestaurant(t.Context(), person, s.place(t, person, name))
	if err != nil {
		t.Fatal(err)
	}
	return added
}

func (s site) shown(t *testing.T) []string {
	t.Helper()
	restaurants, err := s.store.ListRestaurants(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	ids := []string{}
	for _, r := range restaurants {
		ids = append(ids, r.ID)
	}
	return ids
}

func TestAddRestaurant(t *testing.T) {
	t.Parallel()
	s := openSite(t)
	ctx := t.Context()

	added := s.add(t, s.ana, "Kuya's Grill")
	// The spelling of the sample.
	if added.ID != "kuyas-grill" || added.Cuisine != "Thai" {
		t.Errorf("got %+v", added)
	}
	added.Tags = []string{}
	if got, err := s.store.FindRestaurant(ctx, added.ID); err != nil || !reflect.DeepEqual(got, added) {
		t.Errorf("got  %+v, %v\nwant %+v", got, err, added)
	}
	if got, want := s.shown(t), []string{"sample", "kuyas-grill"}; !slices.Equal(got, want) {
		t.Errorf("shows %v, want %v", got, want)
	}
	s.add(t, s.ana, "Second")
	posts, err := s.store.ListPosts(ctx, s.ana)
	// Both came at the same moment here. The dish that came with a place isn't one they added to a menu.
	if err != nil || !slices.Equal(posts.Restaurants, []string{"kuyas-grill", "second"}) || len(posts.Dishes) != 0 {
		t.Errorf("got %+v, %v", posts, err)
	}
	if student, err := s.store.FindStudent(ctx, s.ana); err != nil || len(student.Restaurants) != 2 {
		t.Errorf("got %+v, %v", student, err)
	}

	// Photos of a place stay, and can't go to another one.
	again := s.place(t, s.ana, "Third")
	again.Photos = []string{added.Photos[0].ID}
	theirs := s.place(t, s.ana, "Third")
	theirs.Photos = []string{s.photo(t, s.ben)}
	for name, fields := range map[string]restaurant.NewFields{"used": again, "of someone else": theirs} {
		var form app.MistakesError
		if _, err := s.posting.AddRestaurant(ctx, s.ana, fields); !errors.As(err, &form) || form.Mistakes["photos"] == "" || len(form.Mistakes) != 1 {
			t.Errorf("a photo %s: got %v", name, err)
		}
	}
	if len(s.shown(t)) != 3 {
		t.Errorf("shows %v", s.shown(t))
	}
}

func TestManyAddRestaurantsAtOnce(t *testing.T) {
	t.Parallel()

	// addAll says how many got in. The others must be refused for a reason people can read.
	addAll := func(t *testing.T, s site, all []restaurant.NewFields, person func(int) string) int {
		t.Helper()
		var added atomic.Int32
		var adding sync.WaitGroup
		for i, fields := range all {
			adding.Go(func() {
				_, err := s.posting.AddRestaurant(t.Context(), person(i), fields)
				var form app.MistakesError
				var enough app.DailyLimitError
				if err == nil {
					added.Add(1)
				} else if !errors.As(err, &form) && !errors.As(err, &enough) {
					t.Error(err)
				}
			})
		}
		adding.Wait()
		return int(added.Load())
	}

	t.Run("the same place from two people", func(t *testing.T) {
		t.Parallel()
		s := openSite(t)
		person := func(i int) string { return []string{s.ana, s.ben}[i%2] }
		var all []restaurant.NewFields
		for i := range 20 {
			all = append(all, s.place(t, person(i), "Kuya's Grill"))
		}
		if added := addAll(t, s, all, person); added != 1 || len(s.shown(t)) != 2 {
			t.Errorf("added %d: %v", added, s.shown(t))
		}
	})

	t.Run("the same name at two spots gets two addresses", func(t *testing.T) {
		t.Parallel()
		s := openSite(t)
		inside, outside := s.place(t, s.ana, "Kuya's Grill"), s.place(t, s.ben, "Kuya's Grill")
		outside.BuildingID, outside.Pin = "none", &restaurant.Location{Latitude: 14.5648, Longitude: 120.9932}
		addAll(t, s, []restaurant.NewFields{inside, outside}, func(i int) string { return []string{s.ana, s.ben}[i] })
		got := s.shown(t)
		slices.Sort(got)
		if want := []string{"kuyas-grill", "kuyas-grill-2", "sample"}; !slices.Equal(got, want) {
			t.Errorf("got %v", got)
		}
	})

	t.Run("one person stops at fifteen", func(t *testing.T) {
		t.Parallel()
		s := openSite(t)
		var all []restaurant.NewFields
		for i := range 20 {
			all = append(all, s.place(t, s.ana, fmt.Sprintf("Place %d", i)))
		}
		if added := addAll(t, s, all, func(int) string { return s.ana }); added != 15 {
			t.Errorf("added %d", added)
		}
		// Hiding spam doesn't make room for more, and someone else still can.
		if _, err := s.store.SetHidden(t.Context(), s.shown(t)[1], true); err != nil {
			t.Fatal(err)
		}
		var enough app.DailyLimitError
		if _, err := s.posting.AddRestaurant(t.Context(), s.ana, s.place(t, s.ana, "One more")); !errors.As(err, &enough) {
			t.Errorf("got %v", err)
		}
		s.add(t, s.ben, "One more")
	})
}
