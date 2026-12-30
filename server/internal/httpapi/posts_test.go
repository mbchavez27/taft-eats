package httpapi

import (
	"context"
	"fmt"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strings"
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/domain/restaurant"
)

// fakePosting writes down exactly what it was asked, and gives one answer.
type fakePosting struct {
	asked string
	place restaurant.NewFields
	err   error
}

func (f *fakePosting) PostReview(_ context.Context, token, restaurantID string, stars int, text string) error {
	f.asked = fmt.Sprintf("review|%s|%s|%d|%s", token, restaurantID, stars, text)
	return f.err
}

func (f *fakePosting) AddDish(_ context.Context, token, restaurantID string, fields restaurant.DishFields) error {
	f.asked = strings.Join([]string{"dish", token, restaurantID, fields.Name, fields.Price, fields.Group, fields.Description}, "|")
	return f.err
}

func (f *fakePosting) AddRestaurant(_ context.Context, token string, fields restaurant.NewFields) (app.Restaurant, error) {
	f.asked = "place|" + token
	f.place = fields
	return app.Restaurant{ID: "kuyas-grill", Name: "Kuya's Grill"}, f.err
}

func (f *fakePosting) PostsOf(_ context.Context, token string) (app.Posts, error) {
	f.asked = "posts|" + token
	return app.Posts{Dishes: []app.AddedDish{{RestaurantID: "kanto", Group: "Snacks", Item: app.MenuItem{Name: "Turon", Price: 25}}}, Restaurants: []string{"kanto"}}, f.err
}

func TestPosting(t *testing.T) {
	const dish = `{"name":"Turon","price":"25","groupName":"Snacks","description":"Hot"}`
	tests := map[string]struct {
		method, path, sent string
		err                error
		asked              string
		status             int
		body               string
	}{
		"a review":      {"PUT", "/restaurants/kanto/review", `{"stars":4,"text":"Good."}`, nil, "review|mine|kanto|4|Good.", 204, ""},
		"without stars": {"PUT", "/restaurants/kanto/review", `{"stars":null,"text":"Good."}`, nil, "review|mine|kanto|0|Good.", 204, ""},
		"a dish":        {"POST", "/restaurants/kanto/dishes", dish, nil, "dish|mine|kanto|Turon|25|Snacks|Hot", 204, ""},
		"my posts":      {"GET", "/me/posts", "", nil, "posts|mine", 200, `{"reviews":[],"dishes":[{"restaurantId":"kanto","groupName":"Snacks","item":{"name":"Turon","price":25}}],"restaurants":["kanto"]}`},
		"enough today":  {"POST", "/restaurants/kanto/dishes", dish, app.DailyLimitError{Most: 50, Of: "dishes"}, "dish|mine|kanto|Turon|25|Snacks|Hot", 429, `{"error":"You can add 50 dishes a day. Try again tomorrow."}`},
		"claimed":       {"POST", "/restaurants/kanto/dishes", dish, app.ErrClaimed, "dish|mine|kanto|Turon|25|Snacks|Hot", 409, `{"error":"The owner looks after this menu now, so only they can add to it."}`},
		"a place":       {"POST", "/restaurants", "{}", nil, "place|mine", 201, `{"id":"kuyas-grill","name":"Kuya's Grill"}`},
		"wrong place":   {"POST", "/restaurants", "{}", app.MistakesError{Mistakes: map[string]string{"dishes.0.name": "Add at least one dish."}}, "place|mine", 422, `{"mistakes":{"dishes.0.name":"Add at least one dish."}}`},
		"no pin at all": {"POST", "/restaurants", `{"pin":"here"}`, nil, "", 400, `{"error":"This couldn't be read."}`},
		"signed out":    {"GET", "/me/posts", "", app.ErrNotSignedIn, "posts|mine", 401, `{"error":"Sign in first."}`},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			posting := &fakePosting{err: test.err}
			request := httptest.NewRequestWithContext(t.Context(), test.method, test.path, strings.NewReader(test.sent))
			request.AddCookie(&http.Cookie{Name: "session", Value: "mine"})
			response := httptest.NewRecorder()
			New(fakeStore{}, &fakeAccounts{}, posting, &fakePhotos{}, Options{}, slog.New(slog.DiscardHandler)).ServeHTTP(response, request)

			if posting.asked != test.asked {
				t.Errorf("asked %q, want %q", posting.asked, test.asked)
			}
			if got := strings.TrimSpace(response.Body.String()); response.Code != test.status || got != test.body {
				t.Errorf("got %d %s, want %d %s", response.Code, got, test.status, test.body)
			}
		})
	}
}

func TestReadsNewRestaurant(t *testing.T) {
	const sent = `{"name":"Kuya's Grill","cuisine":"Filipino","photos":["a"],"menuPhotos":["b"],"dishes":[{"name":"Lomi","type":"Snacks","price":"85"}],
		"cheapest":"80","priciest":"120","hours":{"isSame":true,"opens":"08:00","closes":"21:00","days":[{"isOpen":true,"opens":"","closes":""},{"isOpen":false,"opens":"09:00","closes":"10:00"}]},
		"buildingId":"agno","whereToLook":"Stall 3","pin":{"latitude":14.5,"longitude":120.9}}`
	posting := &fakePosting{}
	request := httptest.NewRequestWithContext(t.Context(), "POST", "/restaurants", strings.NewReader(sent))
	New(fakeStore{}, &fakeAccounts{}, posting, &fakePhotos{}, Options{}, slog.New(slog.DiscardHandler)).ServeHTTP(httptest.NewRecorder(), request)
	want := restaurant.NewFields{
		Name: "Kuya's Grill", Cuisine: "Filipino", Photos: []string{"a"}, MenuPhotos: []string{"b"}, Dishes: []restaurant.DishFields{{Name: "Lomi", Group: "Snacks", Price: "85"}},
		Cheapest: "80", Priciest: "120", BuildingID: "agno", WhereToLook: "Stall 3", Pin: &restaurant.Location{Latitude: 14.5, Longitude: 120.9},
		Hours: restaurant.HoursFields{IsSame: true, Opens: "08:00", Closes: "21:00", Days: [7]restaurant.DayFields{{IsOpen: true}, {Opens: "09:00", Closes: "10:00"}}},
	}
	if !reflect.DeepEqual(posting.place, want) {
		t.Errorf("got  %+v\nwant %+v", posting.place, want)
	}
}
