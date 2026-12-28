package httpapi

import (
	"context"
	"net/http"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/domain/restaurant"
)

// Posting is what the handlers need for letting people add things.
type Posting interface {
	PostReview(ctx context.Context, token, restaurantID string, stars int, text string) error
	AddDish(ctx context.Context, token, restaurantID string, fields restaurant.DishFields) error
	AddRestaurant(ctx context.Context, token string, fields restaurant.NewFields) (app.Restaurant, error)
	PostsOf(ctx context.Context, token string) (app.Posts, error)
}

func (a api) postReview(w http.ResponseWriter, r *http.Request) {
	var typed struct {
		Stars int
		Text  string
	}
	if !a.read(w, r, &typed) {
		return
	}
	a.done(w, r, a.posting.PostReview(r.Context(), tokenOf(r), r.PathValue("id"), typed.Stars, typed.Text))
}

func (a api) addDish(w http.ResponseWriter, r *http.Request) {
	var typed struct{ Name, Price, GroupName, Description string }
	if !a.read(w, r, &typed) {
		return
	}
	fields := restaurant.DishFields{Name: typed.Name, Price: typed.Price, Group: typed.GroupName, Description: typed.Description}
	a.done(w, r, a.posting.AddDish(r.Context(), tokenOf(r), r.PathValue("id"), fields))
}

func (a api) addRestaurant(w http.ResponseWriter, r *http.Request) {
	var typed struct {
		Name, Cuisine      string
		Photos, MenuPhotos []string
		Dishes             []struct{ Name, Type, Price string }
		Cheapest, Priciest string
		Hours              restaurant.HoursFields
		BuildingID         string
		WhereToLook        string
		Pin                *restaurant.Location
	}
	if !a.read(w, r, &typed) {
		return
	}
	fields := restaurant.NewFields{
		Name: typed.Name, Cuisine: typed.Cuisine, Photos: typed.Photos, MenuPhotos: typed.MenuPhotos, Cheapest: typed.Cheapest, Priciest: typed.Priciest,
		Hours: typed.Hours, BuildingID: typed.BuildingID, WhereToLook: typed.WhereToLook, Pin: typed.Pin,
	}
	for _, dish := range typed.Dishes {
		fields.Dishes = append(fields.Dishes, restaurant.DishFields{Name: dish.Name, Group: dish.Type, Price: dish.Price})
	}
	added, err := a.posting.AddRestaurant(r.Context(), tokenOf(r), fields)
	if err != nil {
		a.fail(w, r, err)
		return
	}
	a.send(w, r, http.StatusCreated, addedRestaurantBody{ID: added.ID, Name: added.Name})
}

func (a api) myPosts(w http.ResponseWriter, r *http.Request) {
	posts, err := a.posting.PostsOf(r.Context(), tokenOf(r))
	if err != nil {
		a.fail(w, r, err)
		return
	}
	a.send(w, r, http.StatusOK, postsFrom(posts))
}

func (a api) done(w http.ResponseWriter, r *http.Request, err error) {
	if err != nil {
		a.fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
