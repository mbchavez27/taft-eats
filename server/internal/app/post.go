package app

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/domain/restaurant"
	"github.com/mbchavez27/taft-eats/server/internal/domain/review"
)

// How much one account may post a day, so nobody can fill the site with spam.
const (
	// Changing a review doesn't count.
	reviewsPerDay     = 25
	dishesPerDay      = 50
	restaurantsPerDay = 15
)

// Every day starts in Manila, which never changes its clock.
var manila = time.FixedZone("Manila", 8*60*60)

// AddedDish is a dish that someone put on a menu.
type AddedDish struct {
	RestaurantID string
	Group        string
	Item         MenuItem
}

// Posts is everything one person added, newest first.
type Posts struct {
	Reviews []Review
	Dishes  []AddedDish
	// By id.
	Restaurants []string
}

// ErrClaimed means that only the owner may change this menu.
var ErrClaimed = errors.New("the owner looks after this menu")

// DailyLimitError means that someone has to wait until tomorrow.
type DailyLimitError struct {
	Most int
	// What there were too many of, such as "new reviews".
	Of string
}

func (e DailyLimitError) Error() string {
	return fmt.Sprintf("You can add %d %s a day. Try again tomorrow.", e.Most, e.Of)
}

// NewReview is a review that passed every check.
type NewReview struct {
	AuthorID     string
	RestaurantID string
	Stars        int
	Text         string
}

// MenuMoment is what a menu and a person's day look like while nobody else can change them.
type MenuMoment struct {
	IsClaimed bool
	Menu      []restaurant.MenuGroup
	// How many dishes they already added today.
	AddedToday int
}

// PostStore is what posting needs from the database.
type PostStore interface {
	// SaveReview replaces what the person wrote there before. A new one asks first, with how many new ones they
	// already posted since then. It gives ErrNotFound without such a place.
	SaveReview(ctx context.Context, review NewReview, now, since time.Time, mayAdd func(postedToday int) error) error
	// AddDish saves what is decided, or gives back why not. It gives ErrNotFound without such a place.
	AddDish(ctx context.Context, accountID, restaurantID string, now, since time.Time, decide func(MenuMoment) (restaurant.Dish, error)) error
	// AddRestaurant saves what is decided, while nobody else can add one, or gives back why not.
	AddRestaurant(ctx context.Context, accountID string, now, since time.Time, decide func(NewRestaurantMoment) (Restaurant, error)) error
	ListPosts(ctx context.Context, accountID string) (Posts, error)
}

type whoever interface {
	Whose(ctx context.Context, token string) (Account, error)
}

// Posting lets people who are signed in add reviews and dishes.
type Posting struct {
	store  PostStore
	people whoever
	now    func() time.Time
}

// NewPosting makes one for the whole server to share.
func NewPosting(store PostStore, people whoever, now func() time.Time) *Posting {
	return &Posting{store: store, people: people, now: now}
}

// PostReview replaces their earlier one at the same place.
func (p *Posting) PostReview(ctx context.Context, token, restaurantID string, stars int, text string) error {
	author, err := p.people.Whose(ctx, token)
	if err != nil {
		return err
	}
	text, mistakes := review.Read(stars, text)
	if len(mistakes) > 0 {
		return MistakesError{mistakes}
	}
	now := p.now()
	return p.store.SaveReview(ctx, NewReview{AuthorID: author.ID, RestaurantID: restaurantID, Stars: stars, Text: text}, now, startOfDay(now), func(postedToday int) error {
		if postedToday >= reviewsPerDay {
			return DailyLimitError{Most: reviewsPerDay, Of: "new reviews"}
		}
		return nil
	})
}

// AddDish is only for a place that no owner looks after yet.
func (p *Posting) AddDish(ctx context.Context, token, restaurantID string, fields restaurant.DishFields) error {
	person, err := p.people.Whose(ctx, token)
	if err != nil {
		return err
	}
	now := p.now()
	return p.store.AddDish(ctx, person.ID, restaurantID, now, startOfDay(now), func(moment MenuMoment) (restaurant.Dish, error) {
		if moment.IsClaimed {
			return restaurant.Dish{}, ErrClaimed
		}
		dish, mistakes := restaurant.ReadDish(fields, moment.Menu)
		if len(mistakes) > 0 {
			return restaurant.Dish{}, MistakesError{mistakes}
		}
		if moment.AddedToday >= dishesPerDay {
			return restaurant.Dish{}, DailyLimitError{Most: dishesPerDay, Of: "dishes"}
		}
		return dish, nil
	})
}

// PostsOf gives everything that whoever is signed in added.
func (p *Posting) PostsOf(ctx context.Context, token string) (Posts, error) {
	person, err := p.people.Whose(ctx, token)
	if err != nil {
		return Posts{}, err
	}
	return p.store.ListPosts(ctx, person.ID)
}

func startOfDay(now time.Time) time.Time {
	year, month, day := now.In(manila).Date()
	return time.Date(year, month, day, 0, 0, 0, 0, manila)
}
