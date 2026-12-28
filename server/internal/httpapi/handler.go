// Package httpapi answers HTTP requests with JSON.
package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/app"
)

// Hosts give up on a health check after a few seconds, so answer before that.
const pingTimeout = 2 * time.Second

// Store is what the handlers need from the database.
type Store interface {
	Ping(ctx context.Context) error
	ListLandmarks(ctx context.Context) ([]app.Landmark, error)
	ListRestaurants(ctx context.Context) ([]app.Restaurant, error)
	FindRestaurant(ctx context.Context, id string) (app.Restaurant, error)
	ListReviews(ctx context.Context, restaurantID string) ([]app.Review, error)
	FindStudent(ctx context.Context, id string) (app.Student, error)
}

// Options is what differs between the real site and a computer of ours.
type Options struct {
	// SecureCookies only sends the session over HTTPS.
	SecureCookies bool
	// SampleSignIn lets anyone in as a made-up student. Never on the real site.
	SampleSignIn bool
}

type api struct {
	store    Store
	accounts Accounts
	posting  Posting
	photos   Photos
	options  Options
	log      *slog.Logger
}

// New gives the handler of every address.
func New(store Store, accounts Accounts, posting Posting, photos Photos, options Options, log *slog.Logger) http.Handler {
	a := api{store: store, accounts: accounts, posting: posting, photos: photos, options: options, log: log}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", a.health)
	mux.HandleFunc("GET /landmarks", a.landmarks)
	mux.HandleFunc("GET /restaurants", a.restaurants)
	mux.HandleFunc("POST /restaurants", a.addRestaurant)
	mux.HandleFunc("GET /restaurants/{id}", a.restaurant)
	mux.HandleFunc("GET /restaurants/{id}/reviews", a.reviews)
	mux.HandleFunc("GET /students/{id}", a.student)
	mux.HandleFunc("POST /accounts", a.signUp)
	mux.HandleFunc("POST /sessions", a.signIn)
	mux.HandleFunc("DELETE /sessions/current", a.signOut)
	mux.HandleFunc("GET /me", a.me)
	mux.HandleFunc("PATCH /me", a.updateMe)
	mux.HandleFunc("PUT /me/password", a.changePassword)
	mux.HandleFunc("GET /me/posts", a.myPosts)
	mux.HandleFunc("PUT /restaurants/{id}/review", a.postReview)
	mux.HandleFunc("POST /restaurants/{id}/dishes", a.addDish)
	mux.HandleFunc("POST /photos", a.addPhoto)
	mux.HandleFunc("GET /photos/{id}/{size}", a.photo)
	if options.SampleSignIn {
		mux.HandleFunc("POST /sessions/sample", a.signInAsSample)
	}
	// Refuses changes that another site sends from someone's browser.
	return logRequests(log, http.NewCrossOriginProtection().Handler(mux))
}

func (a api) health(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), pingTimeout)
	defer cancel()
	if err := a.store.Ping(ctx); err != nil {
		a.log.ErrorContext(r.Context(), "database doesn't answer", "error", err)
		a.send(w, r, http.StatusServiceUnavailable, errorBody{Error: "The database doesn't answer."})
		return
	}
	a.send(w, r, http.StatusOK, healthBody{Status: "ok"})
}

func (a api) landmarks(w http.ResponseWriter, r *http.Request) {
	landmarks, err := a.store.ListLandmarks(r.Context())
	if err != nil {
		a.fail(w, r, err)
		return
	}
	a.send(w, r, http.StatusOK, bodies(landmarks, landmarkFrom))
}

func (a api) restaurants(w http.ResponseWriter, r *http.Request) {
	restaurants, err := a.store.ListRestaurants(r.Context())
	if err != nil {
		a.fail(w, r, err)
		return
	}
	a.send(w, r, http.StatusOK, bodies(restaurants, restaurantFrom))
}

func (a api) restaurant(w http.ResponseWriter, r *http.Request) {
	restaurant, err := a.store.FindRestaurant(r.Context(), r.PathValue("id"))
	if err != nil {
		a.fail(w, r, err)
		return
	}
	a.send(w, r, http.StatusOK, restaurantFrom(restaurant))
}

func (a api) reviews(w http.ResponseWriter, r *http.Request) {
	reviews, err := a.store.ListReviews(r.Context(), r.PathValue("id"))
	if err != nil {
		a.fail(w, r, err)
		return
	}
	a.send(w, r, http.StatusOK, bodies(reviews, reviewFrom))
}

func (a api) student(w http.ResponseWriter, r *http.Request) {
	student, err := a.store.FindStudent(r.Context(), r.PathValue("id"))
	if err != nil {
		a.fail(w, r, err)
		return
	}
	a.send(w, r, http.StatusOK, studentFrom(student))
}

// fail logs what went wrong, and only tells people that something did.
func (a api) fail(w http.ResponseWriter, r *http.Request, err error) {
	var form app.MistakesError
	var enough app.DailyLimitError
	switch {
	case errors.As(err, &form):
		a.send(w, r, http.StatusUnprocessableEntity, mistakesBody{Mistakes: form.Mistakes})
		return
	case errors.As(err, &enough):
		a.send(w, r, http.StatusTooManyRequests, errorBody{Error: enough.Error()})
		return
	case errors.Is(err, app.ErrClaimed):
		a.send(w, r, http.StatusConflict, errorBody{Error: "The owner looks after this menu now, so only they can add to it."})
		return
	case errors.Is(err, app.ErrBlocked):
		a.send(w, r, http.StatusForbidden, errorBody{Error: "This account is blocked, so it can't be used anymore."})
		return
	case errors.Is(err, app.ErrNotFound):
		a.send(w, r, http.StatusNotFound, errorBody{Error: "Not found."})
		return
	case errors.Is(err, app.ErrNotSignedIn):
		a.send(w, r, http.StatusUnauthorized, errorBody{Error: "Sign in first."})
		return
	case errors.Is(err, app.ErrTooMany):
		a.send(w, r, http.StatusTooManyRequests, errorBody{Error: "Too many tries. Wait a while, then try again."})
		return
	}
	level := slog.LevelError
	if r.Context().Err() != nil {
		// They left before the end, such as in the middle of sending a photo.
		level = slog.LevelInfo
	}
	a.log.Log(r.Context(), level, "request failed", "path", r.URL.Path, "error", err)
	a.send(w, r, http.StatusInternalServerError, errorBody{Error: "Something went wrong. Try again."})
}

func (a api) send(w http.ResponseWriter, r *http.Request, status int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		a.log.WarnContext(r.Context(), "answer not sent", "path", r.URL.Path, "error", err)
	}
}
