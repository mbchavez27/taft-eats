package app

import (
	"context"
	"errors"
	"reflect"
	"testing"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/domain/restaurant"
	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
)

type onlyAna struct{}

func (onlyAna) Whose(_ context.Context, token string) (Account, error) {
	if token != "ana's" {
		return Account{}, ErrNotSignedIn
	}
	return Account{ID: "ana"}, nil
}

// fakePosts has one place, and writes down what gets through.
type fakePosts struct {
	moment      MenuMoment
	postedToday int
	since       time.Time
	review      NewReview
	dish        restaurant.Dish
	dishBy      string
	newMoment   NewRestaurantMoment
	place       Restaurant
}

func (f *fakePosts) SaveReview(_ context.Context, review NewReview, _, since time.Time, mayAdd func(int) error) error {
	if err := mayAdd(f.postedToday); err != nil {
		return err
	}
	f.review, f.since = review, since
	return nil
}

func (f *fakePosts) AddDish(_ context.Context, accountID, _ string, _, since time.Time, decide func(MenuMoment) (restaurant.Dish, error)) error {
	dish, err := decide(f.moment)
	if err != nil {
		return err
	}
	f.dish, f.dishBy, f.since = dish, accountID, since
	return nil
}

func (f *fakePosts) AddRestaurant(_ context.Context, accountID string, _, since time.Time, decide func(NewRestaurantMoment) (Restaurant, error)) error {
	place, err := decide(f.newMoment)
	if err != nil {
		return err
	}
	f.place, f.dishBy, f.since = place, accountID, since
	return nil
}

func (f *fakePosts) ListPosts(_ context.Context, accountID string) (Posts, error) {
	return Posts{Reviews: []Review{{AuthorID: accountID}}}, nil
}

// Already Monday in Manila.
func sundayNight() time.Time { return time.Date(2026, 12, 27, 16, 30, 0, 0, time.UTC) }

var mondayInManila = time.Date(2026, 12, 27, 16, 0, 0, 0, time.UTC)

func TestPostReview(t *testing.T) {
	store := &fakePosts{postedToday: reviewsPerDay - 1}
	posting := NewPosting(store, onlyAna{}, sundayNight)
	if err := posting.PostReview(t.Context(), "ana's", "kanto", 4, " Good  rice. "); err != nil {
		t.Fatal(err)
	}
	if want := (NewReview{AuthorID: "ana", RestaurantID: "kanto", Stars: 4, Text: "Good rice."}); store.review != want {
		t.Errorf("got %+v, want %+v", store.review, want)
	}
	if !store.since.Equal(mondayInManila) {
		t.Errorf("the day started at %v", store.since)
	}

	store.postedToday = reviewsPerDay
	err := posting.PostReview(t.Context(), "ana's", "kanto", 4, "Good rice.")
	if err == nil || err.Error() != "You can add 25 new reviews a day. Try again tomorrow." {
		t.Errorf("got %v", err)
	}
	if err := posting.PostReview(t.Context(), "made up", "kanto", 4, "Good rice."); !errors.Is(err, ErrNotSignedIn) {
		t.Errorf("got %v, want ErrNotSignedIn", err)
	}
	var form MistakesError
	if err := posting.PostReview(t.Context(), "ana's", "kanto", 0, ""); !errors.As(err, &form) || len(form.Mistakes) != 2 {
		t.Errorf("got %v", err)
	}
}

func TestAddDish(t *testing.T) {
	turon := restaurant.DishFields{Name: "Turon", Price: "25", Group: "snacks"}
	menu := []restaurant.MenuGroup{{Name: "Snacks", Dishes: []string{"Kwek-kwek"}}}
	tests := map[string]struct {
		token  string
		fields restaurant.DishFields
		moment MenuMoment
		want   error
	}{
		"fine":                 {"ana's", turon, MenuMoment{Menu: menu, AddedToday: dishesPerDay - 1}, nil},
		"nobody":               {"", turon, MenuMoment{Menu: menu}, ErrNotSignedIn},
		"claimed a moment ago": {"ana's", turon, MenuMoment{Menu: menu, IsClaimed: true}, ErrClaimed},
		"the last of the day":  {"ana's", turon, MenuMoment{Menu: menu, AddedToday: dishesPerDay}, DailyLimitError{50, "dishes"}},
		"a twin": {
			"ana's", restaurant.DishFields{Name: "kwek-kwek", Price: "25", Group: "Snacks"}, MenuMoment{Menu: menu},
			MistakesError{typed.Mistakes{"name": "Kwek-kwek is already in Snacks."}},
		},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			store := &fakePosts{moment: test.moment}
			err := NewPosting(store, onlyAna{}, sundayNight).AddDish(t.Context(), test.token, "kanto", test.fields)
			if !reflect.DeepEqual(err, test.want) {
				t.Fatalf("got %v, want %v", err, test.want)
			}
			if test.want != nil {
				if store.dishBy != "" {
					t.Errorf("saved %+v anyway", store.dish)
				}
				return
			}
			if want := (restaurant.Dish{Group: "Snacks", Name: "Turon", Price: 25}); store.dish != want || store.dishBy != "ana" || !store.since.Equal(mondayInManila) {
				t.Errorf("saved %+v by %q since %v", store.dish, store.dishBy, store.since)
			}
		})
	}
}

func TestPostsOf(t *testing.T) {
	posting := NewPosting(&fakePosts{}, onlyAna{}, sundayNight)
	if posts, err := posting.PostsOf(t.Context(), "ana's"); err != nil || posts.Reviews[0].AuthorID != "ana" {
		t.Errorf("got %+v, %v", posts, err)
	}
	if _, err := posting.PostsOf(t.Context(), ""); !errors.Is(err, ErrNotSignedIn) {
		t.Errorf("got %v, want ErrNotSignedIn", err)
	}
}
