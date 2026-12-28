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
