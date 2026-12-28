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

type api struct {
	store Store
	log   *slog.Logger
}

// New gives the handler of every address.
func New(store Store, log *slog.Logger) http.Handler {
	a := api{store: store, log: log}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", a.health)
	mux.HandleFunc("GET /landmarks", a.landmarks)
	mux.HandleFunc("GET /restaurants", a.restaurants)
	mux.HandleFunc("GET /restaurants/{id}", a.restaurant)
	mux.HandleFunc("GET /restaurants/{id}/reviews", a.reviews)
	mux.HandleFunc("GET /students/{id}", a.student)
	return logRequests(log, mux)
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
	if errors.Is(err, app.ErrNotFound) {
		a.send(w, r, http.StatusNotFound, errorBody{Error: "Not found."})
		return
	}
	a.log.ErrorContext(r.Context(), "request failed", "path", r.URL.Path, "error", err)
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
