package httpapi

import (
	"context"
	"fmt"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/domain/account"
)

// fakeAccounts writes down exactly what it was asked, and gives one answer.
type fakeAccounts struct {
	asked string
	err   error
}

var kai = app.Account{ID: "kai", Name: "Kai M.", Email: "kai@dlsu.edu.ph", Method: "Google", School: "DLSU"}

func (f *fakeAccounts) session(asked ...string) (app.Session, error) {
	f.asked = strings.Join(asked, "|")
	return app.Session{Token: "secret", ExpiresAt: time.Date(2027, 1, 27, 0, 0, 0, 0, time.UTC)}, f.err
}

func (f *fakeAccounts) SignUp(_ context.Context, visitor, name, email, password string) (app.Session, error) {
	return f.session("sign up", visitor, name, email, password)
}

func (f *fakeAccounts) SignIn(_ context.Context, visitor, email, password string) (app.Session, error) {
	return f.session("sign in", visitor, email, password)
}

func (f *fakeAccounts) SignInAsSample(context.Context) (app.Session, error) {
	return f.session("sample")
}

func (f *fakeAccounts) SignOut(_ context.Context, token string) error {
	f.asked = "sign out|" + token
	return f.err
}

func (f *fakeAccounts) Whose(_ context.Context, token string) (app.Account, error) {
	f.asked = "whose|" + token
	return kai, f.err
}

func (f *fakeAccounts) UpdateProfile(_ context.Context, token, name, bio string) (app.Account, error) {
	f.asked = strings.Join([]string{"update", token, name, bio}, "|")
	return kai, f.err
}

func (f *fakeAccounts) ChangePassword(_ context.Context, visitor, token, current, next string) error {
	f.asked = strings.Join([]string{"change", visitor, token, current, next}, "|")
	return f.err
}

func TestAccountAnswers(t *testing.T) {
	const kaiBody = `{"id":"kai","name":"Kai M.","email":"kai@dlsu.edu.ph","method":"Google","school":"DLSU"}`
	const newSession = "session=secret; Path=/; Expires=Wed, 27 Jan 2027 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax"
	const noSession = "session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax"
	mistakes := app.MistakesError{Mistakes: account.Mistakes{"email": "Enter your email."}}
	tests := map[string]struct {
		method, path, sent string
		err                error
		asked              string
		status             int
		cookie, body       string
	}{
		"sign up":         {"POST", "/accounts", `{"name":"Ana","email":"a@b.co","password":"long enough"}`, nil, "sign up|9.9.9.9|Ana|a@b.co|long enough", 204, newSession, ""},
		"sign in":         {"POST", "/sessions", `{"email":"a@b.co","password":"long enough"}`, nil, "sign in|9.9.9.9|a@b.co|long enough", 204, newSession, ""},
		"sample":          {"POST", "/sessions/sample", "", nil, "sample", 204, newSession, ""},
		"sign out":        {"DELETE", "/sessions/current", "", nil, "sign out|mine", 204, noSession, ""},
		"me":              {"GET", "/me", "", nil, "whose|mine", 200, "", kaiBody},
		"update me":       {"PATCH", "/me", `{"name":"Kai","bio":"Sisig"}`, nil, "update|mine|Kai|Sisig", 200, "", kaiBody},
		"change password": {"PUT", "/me/password", `{"current":"old one","next":"new one"}`, nil, "change|9.9.9.9|mine|old one|new one", 204, "", ""},
		"mistakes":        {"POST", "/accounts", `{}`, mistakes, "sign up|9.9.9.9|||", 422, "", `{"mistakes":{"email":"Enter your email."}}`},
		"blocked":         {"POST", "/sessions", `{}`, app.ErrBlocked, "sign in|9.9.9.9||", 403, "", `{"error":"This account is blocked, so it can't be used anymore."}`},
		"too many":        {"POST", "/sessions", `{}`, app.ErrTooMany, "sign in|9.9.9.9||", 429, "", `{"error":"Too many tries. Wait a while, then try again."}`},
		"nobody":          {"GET", "/me", "", app.ErrNotSignedIn, "whose|mine", 401, "", `{"error":"Sign in first."}`},
		"not JSON":        {"POST", "/sessions", `email=a@b.co`, nil, "", 400, "", `{"error":"This couldn't be read."}`},
		"far too much":    {"POST", "/sessions", fmt.Sprintf(`{"email":%q}`, strings.Repeat("a", maxBodyBytes)), nil, "", 400, "", `{"error":"This couldn't be read."}`},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			accounts := &fakeAccounts{err: test.err}
			request := httptest.NewRequestWithContext(t.Context(), test.method, test.path, strings.NewReader(test.sent))
			request.AddCookie(&http.Cookie{Name: "session", Value: "mine"})
			// Only the last one is from our own host.
			request.Header.Set("X-Forwarded-For", "1.2.3.4, 9.9.9.9")
			response := httptest.NewRecorder()
			New(fakeStore{}, accounts, &fakePosting{}, &fakePhotos{}, Options{SecureCookies: true, SampleSignIn: true}, slog.New(slog.DiscardHandler)).ServeHTTP(response, request)

			if accounts.asked != test.asked {
				t.Errorf("asked %q, want %q", accounts.asked, test.asked)
			}
			if response.Code != test.status {
				t.Errorf("got status %d, want %d", response.Code, test.status)
			}
			if got := response.Header().Get("Set-Cookie"); got != test.cookie {
				t.Errorf("got cookie %q, want %q", got, test.cookie)
			}
			if got := strings.TrimSpace(response.Body.String()); got != test.body {
				t.Errorf("got %s, want %s", got, test.body)
			}
		})
	}
}

func TestOnRealSite(t *testing.T) {
	tests := map[string]struct {
		path, from string
		status     int
	}{
		"nobody gets in as the sample": {"/sessions/sample", "same-origin", 404},
		"another site can't sign in":   {"/sessions", "cross-site", 403},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			accounts := &fakeAccounts{}
			request := httptest.NewRequestWithContext(t.Context(), http.MethodPost, test.path, strings.NewReader("{}"))
			request.Header.Set("Sec-Fetch-Site", test.from)
			response := httptest.NewRecorder()
			New(fakeStore{}, accounts, &fakePosting{}, &fakePhotos{}, Options{SecureCookies: true}, slog.New(slog.DiscardHandler)).ServeHTTP(response, request)
			if response.Code != test.status || accounts.asked != "" {
				t.Errorf("got status %d and asked %q", response.Code, accounts.asked)
			}
		})
	}
}
