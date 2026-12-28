package httpapi

import (
	"context"
	"encoding/json"
	"net"
	"net/http"
	"strings"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/app"
)

const (
	sessionCookie = "session"
	// No form comes close to this.
	maxBodyBytes = 64 << 10
)

// Accounts is what the handlers need for letting people in and out.
type Accounts interface {
	SignUp(ctx context.Context, visitor, name, email, password string) (app.Session, error)
	SignIn(ctx context.Context, visitor, email, password string) (app.Session, error)
	SignInAsSample(ctx context.Context) (app.Session, error)
	SignOut(ctx context.Context, token string) error
	Whose(ctx context.Context, token string) (app.Account, error)
	UpdateProfile(ctx context.Context, token, name, bio string) (app.Account, error)
	ChangePassword(ctx context.Context, visitor, token, current, next string) error
}

func (a api) signUp(w http.ResponseWriter, r *http.Request) {
	var typed struct{ Name, Email, Password string }
	if !a.read(w, r, &typed) {
		return
	}
	session, err := a.accounts.SignUp(r.Context(), visitorOf(r), typed.Name, typed.Email, typed.Password)
	a.letIn(w, r, session, err)
}

func (a api) signIn(w http.ResponseWriter, r *http.Request) {
	var typed struct{ Email, Password string }
	if !a.read(w, r, &typed) {
		return
	}
	session, err := a.accounts.SignIn(r.Context(), visitorOf(r), typed.Email, typed.Password)
	a.letIn(w, r, session, err)
}

func (a api) signInAsSample(w http.ResponseWriter, r *http.Request) {
	session, err := a.accounts.SignInAsSample(r.Context())
	a.letIn(w, r, session, err)
}

func (a api) signOut(w http.ResponseWriter, r *http.Request) {
	if err := a.accounts.SignOut(r.Context(), tokenOf(r)); err != nil {
		a.fail(w, r, err)
		return
	}
	http.SetCookie(w, a.cookie("", time.Unix(0, 0)))
	w.WriteHeader(http.StatusNoContent)
}

func (a api) me(w http.ResponseWriter, r *http.Request) {
	account, err := a.accounts.Whose(r.Context(), tokenOf(r))
	if err != nil {
		a.fail(w, r, err)
		return
	}
	a.send(w, r, http.StatusOK, accountFrom(account))
}

func (a api) updateMe(w http.ResponseWriter, r *http.Request) {
	var typed struct{ Name, Bio string }
	if !a.read(w, r, &typed) {
		return
	}
	account, err := a.accounts.UpdateProfile(r.Context(), tokenOf(r), typed.Name, typed.Bio)
	if err != nil {
		a.fail(w, r, err)
		return
	}
	a.send(w, r, http.StatusOK, accountFrom(account))
}

func (a api) changePassword(w http.ResponseWriter, r *http.Request) {
	var typed struct{ Current, Next string }
	if !a.read(w, r, &typed) {
		return
	}
	if err := a.accounts.ChangePassword(r.Context(), visitorOf(r), tokenOf(r), typed.Current, typed.Next); err != nil {
		a.fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (a api) letIn(w http.ResponseWriter, r *http.Request, session app.Session, err error) {
	if err != nil {
		a.fail(w, r, err)
		return
	}
	http.SetCookie(w, a.cookie(session.Token, session.ExpiresAt))
	w.WriteHeader(http.StatusNoContent)
}

// cookie is out of reach of scripts, and other sites can't send it along with a change.
func (a api) cookie(token string, expires time.Time) *http.Cookie {
	return &http.Cookie{ //nolint:gosec // Only a computer of ours, without HTTPS, goes without Secure.
		Name: sessionCookie, Value: token, Path: "/", Expires: expires,
		HttpOnly: true, Secure: a.options.SecureCookies, SameSite: http.SameSiteLaxMode,
	}
}

func tokenOf(r *http.Request) string {
	cookie, err := r.Cookie(sessionCookie)
	if err != nil {
		return ""
	}
	return cookie.Value
}

// visitorOf is the address of someone's internet connection. The host in front of the site adds it at the end, and
// whatever comes before that could be made up.
func visitorOf(r *http.Request) string {
	forwarded := r.Header.Values("X-Forwarded-For")
	if len(forwarded) > 0 {
		all := strings.Split(forwarded[len(forwarded)-1], ",")
		if last := strings.TrimSpace(all[len(all)-1]); last != "" {
			return last
		}
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

// read answers by itself when the body can't be read.
func (a api) read(w http.ResponseWriter, r *http.Request, into any) bool {
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBodyBytes)).Decode(into); err != nil {
		a.send(w, r, http.StatusBadRequest, errorBody{Error: "This couldn't be read."})
		return false
	}
	return true
}
