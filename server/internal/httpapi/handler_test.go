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
	landmarks []app.Landmark
	err       error
}

func (f fakeStore) Ping(context.Context) error { return f.err }

func (f fakeStore) ListLandmarks(context.Context) ([]app.Landmark, error) { return f.landmarks, f.err }

func TestAnswers(t *testing.T) {
	broken := fakeStore{err: errors.New("secret password is wrong")}
	places := fakeStore{landmarks: []app.Landmark{
		{ID: "dlsu", Name: "DLSU", FullName: "DLSU, De La Salle University", Kind: "school", IsCampus: true, Latitude: 14.5648, Longitude: 120.9932},
		{ID: "agno", Name: "Agno", FullName: "Agno Food Court", Kind: "building", Latitude: 14.5676, Longitude: 120.991},
	}}
	tests := map[string]struct {
		store  fakeStore
		method string
		path   string
		status int
		body   string
	}{
		"healthy":                {fakeStore{}, "GET", "/healthz", 200, `{"status":"ok"}`},
		"database is down":       {broken, "GET", "/healthz", 503, `{"error":"The database doesn't answer."}`},
		"landmarks":              {places, "GET", "/landmarks", 200, `[{"id":"dlsu","name":"DLSU","fullName":"DLSU, De La Salle University","kind":"school","isCampus":true,"location":{"latitude":14.5648,"longitude":120.9932}},{"id":"agno","name":"Agno","fullName":"Agno Food Court","kind":"building","location":{"latitude":14.5676,"longitude":120.991}}]`},
		"no landmarks":           {fakeStore{}, "GET", "/landmarks", 200, `[]`},
		"hides what went wrong":  {broken, "GET", "/landmarks", 500, `{"error":"Something went wrong. Try again."}`},
		"unknown address":        {fakeStore{}, "GET", "/nothing", 404, "404 page not found"},
		"landmarks can't change": {fakeStore{}, "POST", "/landmarks", 405, "Method Not Allowed"},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			response := httptest.NewRecorder()
			New(test.store, slog.New(slog.DiscardHandler)).ServeHTTP(response, httptest.NewRequestWithContext(t.Context(), test.method, test.path, http.NoBody))
			if response.Code != test.status {
				t.Errorf("got status %d, want %d", response.Code, test.status)
			}
			if got := strings.TrimSpace(response.Body.String()); got != test.body {
				t.Errorf("got  %s\nwant %s", got, test.body)
			}
		})
	}
}
