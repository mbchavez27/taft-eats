//go:build integration

package postgres

import (
	"errors"
	"slices"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/google/uuid"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/testdb"
)

func TestPhotos(t *testing.T) {
	t.Parallel()
	ctx := t.Context()
	store, err := Open(ctx, testdb.Start(t))
	if err != nil {
		t.Fatal(err)
	}
	defer store.Close()
	ana, ben := SampleAccount{ID: uuid.New(), Name: "Ana R.", Email: "ana@example.com"}, SampleAccount{ID: uuid.New(), Name: "Ben C.", Email: "ben@example.com"}
	place := app.Restaurant{ID: "place", Name: "Place", Cuisine: "Thai", PriceMin: 5, PriceMax: 5, Tags: []string{}, Photos: []app.Photo{{Sample: "front"}}}
	if err := store.AddSamples(ctx, Samples{Accounts: []SampleAccount{ana, ben}, Restaurants: []app.Restaurant{place}}); err != nil {
		t.Fatal(err)
	}
	now := time.Date(2026, 12, 28, 4, 0, 0, 0, time.UTC)
	today := now.Add(-12 * time.Hour)
	add := func(t *testing.T, person SampleAccount, at time.Time) string {
		t.Helper()
		id := uuid.NewString()
		if err := store.AddPhoto(ctx, id, person.ID.String(), at, today, func(int) error { return nil }); err != nil {
			t.Fatal(err)
		}
		return id
	}

	t.Run("forty at once stop at the limit", func(t *testing.T) {
		add(t, ana, today.Add(-time.Second))
		add(t, ben, now)
		var added, refused atomic.Int32
		var all sync.WaitGroup
		for range 40 {
			all.Go(func() {
				err := store.AddPhoto(ctx, uuid.NewString(), ana.ID.String(), now, today, func(addedToday int) error {
					if addedToday >= 25 {
						return errFull
					}
					return nil
				})
				switch {
				case err == nil:
					added.Add(1)
				case errors.Is(err, errFull):
					refused.Add(1)
				default:
					t.Error(err)
				}
			})
		}
		all.Wait()
		if added.Load() != 25 || refused.Load() != 15 {
			t.Errorf("added %d and refused %d", added.Load(), refused.Load())
		}
		if count, err := store.CountPhotos(ctx, ana.ID.String(), today); err != nil || count != 25 {
			t.Errorf("counted %d, %v", count, err)
		}
	})

	t.Run("only forgets old ones without a place", func(t *testing.T) {
		longAgo := now.Add(-100 * time.Hour)
		before := now.Add(-48 * time.Hour)
		used, second, first := add(t, ben, longAgo.Add(-time.Hour)), add(t, ben, longAgo.Add(time.Minute)), add(t, ben, longAgo)
		if _, err := store.pool.Exec(ctx, "UPDATE restaurant_photos SET photo = NULL, photo_id = $1", used); err != nil {
			t.Fatal(err)
		}
		if wasThere, err := store.ForgetPhoto(ctx, before, func(string) error { return errFull }); wasThere || !errors.Is(err, errFull) {
			t.Errorf("when the files stay: got %v, %v", wasThere, err)
		}
		var forgotten []string
		for {
			wasThere, err := store.ForgetPhoto(ctx, before, func(id string) error {
				forgotten = append(forgotten, id)
				return nil
			})
			if err != nil {
				t.Fatal(err)
			}
			if !wasThere {
				break
			}
		}
		if !slices.Equal(forgotten, []string{first, second}) {
			t.Errorf("forgot %v, want %v and %v", forgotten, first, second)
		}
	})
}
