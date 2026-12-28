package httpapi

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/app"
)

type fakeStore struct {
	landmarks   []app.Landmark
	restaurants []app.Restaurant
	reviews     []app.Review
	student     app.Student
	err         error
}

func (f fakeStore) Ping(context.Context) error { return f.err }

func (f fakeStore) ListLandmarks(context.Context) ([]app.Landmark, error) { return f.landmarks, f.err }

func (f fakeStore) ListRestaurants(context.Context) ([]app.Restaurant, error) {
	return f.restaurants, f.err
}

func (f fakeStore) FindRestaurant(_ context.Context, id string) (app.Restaurant, error) {
	for _, restaurant := range f.restaurants {
		if restaurant.ID == id {
			return restaurant, f.err
		}
	}
	return app.Restaurant{}, app.ErrNotFound
}

// Like the real one, the next two only know the place and person they have, so asking for the wrong one fails.

func (f fakeStore) ListReviews(_ context.Context, restaurantID string) ([]app.Review, error) {
	if len(f.reviews) == 0 || f.reviews[0].RestaurantID != restaurantID {
		return nil, app.ErrNotFound
	}
	return f.reviews, f.err
}

func (f fakeStore) FindStudent(_ context.Context, id string) (app.Student, error) {
	if f.student.ID != id {
		return app.Student{}, app.ErrNotFound
	}
	return f.student, f.err
}

const fullPlace = `{"id":"kanto","name":"Kanto","cuisine":"Filipino","price":{"min":60,"max":120},"walkMinutes":3,"location":{"latitude":14.5,"longitude":120.9},"address":"Agno St","whereToLook":"Stall 12","landmarkId":"agno","hours":[{"opens":"07:00","closes":"21:00"},null,null,null,null,null,null],"isClaimed":true,"tags":["Aircon"],"rating":{"average":4.5,"reviewCount":2,"starCounts":[1,1,0,0,0]},"menu":[{"name":"Rice meals","items":[{"name":"Tapsilog","price":85},{"name":"Laing","price":65,"description":"Taro leaves"}]}],"menuPhotos":[{"small":"/photos/one/small","medium":"/photos/one/medium","large":"/photos/one/large"}],"photos":[{"small":"/front-640.webp","medium":"/front-1280.webp","large":"/front-2560.webp"}]}`

// Whatever nobody added yet is left out, the way the client expects.
const emptyPlace = `{"id":"new","name":"New","cuisine":"Thai","price":{"min":0,"max":0},"walkMinutes":0,"location":{"latitude":0,"longitude":0},"hours":[null,null,null,null,null,null,null],"isClaimed":false,"tags":[],"menuPhotos":[]}`

func TestAnswers(t *testing.T) {
	broken := fakeStore{err: errors.New("secret password is wrong")}
	places := fakeStore{landmarks: []app.Landmark{
		{ID: "dlsu", Name: "DLSU", FullName: "DLSU, De La Salle University", Kind: "school", IsCampus: true, Latitude: 14.5648, Longitude: 120.9932},
		{ID: "agno", Name: "Agno", FullName: "Agno Food Court", Kind: "building", Latitude: 14.5676, Longitude: 120.991},
	}}
	feed := fakeStore{restaurants: []app.Restaurant{
		{
			ID: "kanto", Name: "Kanto", Cuisine: "Filipino", PriceMin: 60, PriceMax: 120, WalkMinutes: 3, Latitude: 14.5, Longitude: 120.9,
			Address: "Agno St", WhereToLook: "Stall 12", LandmarkID: "agno", Hours: [7]*app.DayHours{{Opens: "07:00", Closes: "21:00"}},
			IsClaimed: true, Tags: []string{"Aircon"}, Stars: app.StarCounts{1, 1, 0, 0, 0},
			Menu:   []app.MenuGroup{{Name: "Rice meals", Items: []app.MenuItem{{Name: "Tapsilog", Price: 85}, {Name: "Laing", Price: 65, Description: "Taro leaves"}}}},
			Photos: []app.Photo{{Sample: "front"}}, MenuPhotos: []app.Photo{{ID: "one"}},
		},
		{ID: "new", Name: "New", Cuisine: "Thai"},
	}}
	review := app.Review{ID: "r1", RestaurantID: "kanto", AuthorID: "a1", Author: "Ana R.", Stars: 5, Text: "Sulit <3", Date: "2026-12-08"}
	tests := map[string]struct {
		store  fakeStore
		method string
		path   string
		status int
		body   string
	}{
		"healthy":                  {fakeStore{}, "GET", "/healthz", 200, `{"status":"ok"}`},
		"database is down":         {broken, "GET", "/healthz", 503, `{"error":"The database doesn't answer."}`},
		"landmarks":                {places, "GET", "/landmarks", 200, `[{"id":"dlsu","name":"DLSU","fullName":"DLSU, De La Salle University","kind":"school","isCampus":true,"location":{"latitude":14.5648,"longitude":120.9932}},{"id":"agno","name":"Agno","fullName":"Agno Food Court","kind":"building","location":{"latitude":14.5676,"longitude":120.991}}]`},
		"no landmarks":             {fakeStore{}, "GET", "/landmarks", 200, `[]`},
		"hides what went wrong":    {broken, "GET", "/landmarks", 500, `{"error":"Something went wrong. Try again."}`},
		"every place":              {feed, "GET", "/restaurants", 200, "[" + fullPlace + "," + emptyPlace + "]"},
		"one place":                {feed, "GET", "/restaurants/kanto", 200, fullPlace},
		"unknown place":            {feed, "GET", "/restaurants/nope", 404, `{"error":"Not found."}`},
		"reviews":                  {fakeStore{reviews: []app.Review{review}}, "GET", "/restaurants/kanto/reviews", 200, `[{"id":"r1","restaurantId":"kanto","authorId":"a1","author":"Ana R.","stars":5,"text":"Sulit \u003c3","date":"2026-12-08"}]`},
		"student":                  {fakeStore{student: app.Student{ID: "a1", Name: "Ana R.", School: "DLSU"}}, "GET", "/students/a1", 200, `{"id":"a1","name":"Ana R.","school":"DLSU","reviews":[],"dishes":[],"restaurants":[]}`},
		"reviews of unknown place": {fakeStore{}, "GET", "/restaurants/nope/reviews", 404, `{"error":"Not found."}`},
		"unknown student":          {fakeStore{}, "GET", "/students/nobody", 404, `{"error":"Not found."}`},
		"unknown address":          {fakeStore{}, "GET", "/nothing", 404, "404 page not found"},
		"landmarks can't change":   {fakeStore{}, "POST", "/landmarks", 405, "Method Not Allowed"},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			response := httptest.NewRecorder()
			New(test.store, nil, nil, &fakePhotos{}, Options{}, slog.New(slog.DiscardHandler)).ServeHTTP(response, httptest.NewRequestWithContext(t.Context(), test.method, test.path, http.NoBody))
			if response.Code != test.status {
				t.Errorf("got status %d, want %d", response.Code, test.status)
			}
			if got := strings.TrimSpace(response.Body.String()); got != test.body {
				t.Errorf("got  %s\nwant %s", got, test.body)
			}
		})
	}
}
