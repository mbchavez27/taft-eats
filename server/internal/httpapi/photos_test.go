package httpapi

import (
	"context"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/app"
)

// fakePhotos writes down exactly what it was asked, and gives one answer.
type fakePhotos struct {
	asked string
	err   error
}

func (f *fakePhotos) Add(_ context.Context, token string, file io.Reader) (string, error) {
	f.asked = "add|" + token
	if f.err != nil {
		return "", f.err
	}
	content, err := io.ReadAll(file)
	f.asked += "|" + string(content)
	return "one", err
}

func (f *fakePhotos) Open(_ context.Context, id, size string) (io.ReadCloser, error) {
	f.asked = "open|" + id + "|" + size
	if f.err != nil {
		return nil, f.err
	}
	return io.NopCloser(strings.NewReader("jpeg")), nil
}

func TestPhotos(t *testing.T) {
	tests := map[string]struct {
		method, path string
		err          error
		asked        string
		status       int
		body         string
		cache        string
	}{
		"a new one":     {"POST", "/photos", nil, "add|mine|sisig", 201, `{"id":"one"}`, ""},
		"not a photo":   {"POST", "/photos", app.MistakesError{Mistakes: map[string]string{"photo": "No."}}, "add|mine", 422, `{"mistakes":{"photo":"No."}}`, ""},
		"enough today":  {"POST", "/photos", app.DailyLimitError{Most: 200, Of: "photos"}, "add|mine", 429, `{"error":"You can add 200 photos a day. Try again tomorrow."}`, ""},
		"signed out":    {"POST", "/photos", app.ErrNotSignedIn, "add|mine", 401, `{"error":"Sign in first."}`, ""},
		"without disk":  {"POST", "/photos", errors.New("the disk is full"), "add|mine", 500, `{"error":"Something went wrong. Try again."}`, ""},
		"looking":       {"GET", "/photos/one/small", nil, "open|one|small", 200, "jpeg", "public, max-age=31536000, immutable"},
		"one not there": {"GET", "/photos/one/huge", app.ErrNotFound, "open|one|huge", 404, `{"error":"Not found."}`, ""},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			photos := &fakePhotos{err: test.err}
			sent := strings.NewReader("sisig")
			request := httptest.NewRequestWithContext(t.Context(), test.method, test.path, sent)
			request.AddCookie(&http.Cookie{Name: "session", Value: "mine"})
			response := httptest.NewRecorder()
			New(fakeStore{}, &fakeAccounts{}, &fakePosting{}, photos, Options{}, slog.New(slog.DiscardHandler)).ServeHTTP(response, request)

			if photos.asked != test.asked {
				t.Errorf("asked %q, want %q", photos.asked, test.asked)
			}
			if got := strings.TrimSpace(response.Body.String()); response.Code != test.status || got != test.body {
				t.Errorf("got %d %s, want %d %s", response.Code, got, test.status, test.body)
			}
			if got := response.Header().Get("Cache-Control"); got != test.cache {
				t.Errorf("cached as %q", got)
			}
			if test.method == "POST" && sent.Len() > 0 {
				t.Error("didn't listen to the end")
			}
		})
	}
}
