//go:build integration

package postgres

import (
	"errors"
	"slices"
	"testing"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/domain/restaurant"
)

func TestHide(t *testing.T) {
	t.Parallel()
	s := openSite(t)
	ctx := t.Context()
	place := s.add(t, s.ana, "Kuya's Grill")
	if err := s.posting.PostReview(ctx, s.ben, place.ID, 4, "Good rice."); err != nil {
		t.Fatal(err)
	}
	if err := s.posting.AddDish(ctx, s.ben, place.ID, restaurant.DishFields{Name: "Turon", Price: "25", Group: "Snacks"}); err != nil {
		t.Fatal(err)
	}

	// Twice is fine.
	for range 2 {
		if name, err := s.store.SetHidden(ctx, place.ID, true); err != nil || name != "Kuya's Grill" {
			t.Fatalf("got %q, %v", name, err)
		}
	}
	if got := s.shown(t); !slices.Equal(got, []string{"sample"}) {
		t.Errorf("still shows %v", got)
	}
	if _, err := s.store.FindRestaurant(ctx, place.ID); !errors.Is(err, app.ErrNotFound) {
		t.Errorf("found: %v", err)
	}
	if _, err := s.store.ListReviews(ctx, place.ID); !errors.Is(err, app.ErrNotFound) {
		t.Errorf("found its reviews: %v", err)
	}
	if err := s.posting.PostReview(ctx, s.ana, place.ID, 4, "Good rice."); !errors.Is(err, app.ErrNotFound) {
		t.Errorf("took a review: %v", err)
	}
	for _, person := range []string{s.ana, s.ben} {
		if posts, err := s.store.ListPosts(ctx, person); err != nil || len(posts.Restaurants)+len(posts.Reviews)+len(posts.Dishes) != 0 {
			t.Errorf("still lists %+v, %v", posts, err)
		}
	}
	// The real place can be added after a fake one with its name.
	if genuine := s.add(t, s.ben, "Kuya's Grill"); genuine.ID != "kuyas-grill-2" {
		t.Errorf("got %q", genuine.ID)
	}

	if _, err := s.store.SetHidden(ctx, place.ID, false); err != nil {
		t.Fatal(err)
	}
	if back, err := s.store.FindRestaurant(ctx, place.ID); err != nil || back.Stars.Total() != 1 || len(back.Menu) != 2 || len(back.Photos) != 1 {
		t.Errorf("came back as %+v, %v", back, err)
	}
	if _, err := s.store.SetHidden(ctx, "nope", true); !errors.Is(err, app.ErrNotFound) {
		t.Errorf("got %v", err)
	}
}

func TestBlock(t *testing.T) {
	t.Parallel()
	s := openSite(t)
	ctx := t.Context()
	place := s.add(t, s.ana, "Kuya's Grill")
	session := func(token string) error {
		return s.store.AddSession(ctx, []byte(token), s.ana, s.now, s.now.Add(time.Hour))
	}
	halo := func(person, price string) error {
		return s.posting.AddDish(ctx, person, "sample", restaurant.DishFields{Name: "Halo-halo", Price: price, Group: "Sweets"})
	}
	if err := errors.Join(session("first"), halo(s.ana, "85"), s.posting.PostReview(ctx, s.ana, "sample", 1, "Bad."), s.posting.PostReview(ctx, s.ben, "sample", 5, "Good.")); err != nil {
		t.Fatal(err)
	}

	if name, err := s.store.SetBlocked(ctx, s.ana, true); err != nil || name != "Ana R." {
		t.Fatalf("got %q, %v", name, err)
	}
	if got := s.shown(t); !slices.Equal(got, []string{"sample"}) {
		t.Errorf("still shows %v", got)
	}
	sample, err := s.store.FindRestaurant(ctx, "sample")
	if err != nil || len(sample.Menu) != 1 || sample.Stars != (app.StarCounts{1, 0, 0, 0, 0}) {
		t.Errorf("got %+v, %v", sample, err)
	}
	if reviews, err := s.store.ListReviews(ctx, "sample"); err != nil || len(reviews) != 1 {
		t.Errorf("got %+v, %v", reviews, err)
	}
	if _, err := s.store.FindStudent(ctx, s.ana); !errors.Is(err, app.ErrNotFound) {
		t.Errorf("found: %v", err)
	}
	if _, err := s.store.FindAccountOfSession(ctx, []byte("first"), s.now); !errors.Is(err, app.ErrNotFound) {
		t.Errorf("still signed in: %v", err)
	}
	if err := session("second"); !errors.Is(err, app.ErrBlocked) {
		t.Errorf("signed in again: %v", err)
	}
	recent, err := s.store.ListRecent(ctx, 1)
	if err != nil || len(recent) != 1 {
		t.Fatalf("got %+v, %v", recent, err)
	}
	if got := recent[0]; got.ID != place.ID || got.AccountID != s.ana || got.AccountName != "Ana R." || !got.IsBlocked || got.IsHidden {
		t.Errorf("got %+v", got)
	}

	if _, err := s.store.SetBlocked(ctx, s.ana, false); err != nil {
		t.Fatal(err)
	}
	if sample, err = s.store.FindRestaurant(ctx, "sample"); err != nil || len(sample.Menu) != 2 || sample.Stars.Total() != 2 || len(s.shown(t)) != 2 {
		t.Errorf("came back as %+v, %v", sample, err)
	}

	// Someone else can add the dish of a person who is blocked, and nobody sees it twice.
	if _, err := s.store.SetBlocked(ctx, s.ana, true); err != nil {
		t.Fatal(err)
	}
	if err := s.posting.AddDish(ctx, s.ben, "sample", restaurant.DishFields{Name: "halo-halo", Price: "90", Group: "sweets"}); err != nil {
		t.Fatal(err)
	}
	if sample, err = s.store.FindRestaurant(ctx, "sample"); err != nil || len(sample.Menu) != 2 || !slices.Equal(sample.Menu[1].Items, []app.MenuItem{{Name: "halo-halo", Price: 90}}) {
		t.Errorf("got %+v, %v", sample, err)
	}
	for _, id := range []string{"nope", "00000000-0000-0000-0000-000000000000"} {
		if _, err := s.store.SetBlocked(ctx, id, true); !errors.Is(err, app.ErrNotFound) {
			t.Errorf("%q: got %v", id, err)
		}
	}
}
