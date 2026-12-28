package app

import (
	"context"
	"errors"
	"fmt"
	"testing"
	"time"
)

type savedAccount struct{ id, email, hash string }

type savedSession struct {
	accountID string
	expiresAt time.Time
}

// fakeStore remembers what it is given, and only finds exactly that.
type fakeStore struct {
	accounts []savedAccount
	sessions map[string]savedSession
	profiles map[string][2]string
}

func newFakeStore(accounts ...savedAccount) *fakeStore {
	return &fakeStore{accounts: accounts, sessions: map[string]savedSession{}, profiles: map[string][2]string{}}
}

func (f *fakeStore) AddAccount(_ context.Context, _, email, hash string) (string, error) {
	for _, known := range f.accounts {
		if known.email == email {
			return "", ErrEmailTaken
		}
	}
	f.accounts = append(f.accounts, savedAccount{"new", email, hash})
	return "new", nil
}

func (f *fakeStore) FindPassword(_ context.Context, email string) (string, string, error) {
	for _, known := range f.accounts {
		if known.email == email {
			return known.id, known.hash, nil
		}
	}
	return "", "", ErrNotFound
}

func (f *fakeStore) AddSession(_ context.Context, tokenHash []byte, accountID string, _, expiresAt time.Time) error {
	f.sessions[string(tokenHash)] = savedSession{accountID, expiresAt}
	return nil
}

func (f *fakeStore) FindAccountOfSession(_ context.Context, tokenHash []byte, now time.Time) (Account, error) {
	session, ok := f.sessions[string(tokenHash)]
	if !ok || !now.Before(session.expiresAt) {
		return Account{}, ErrNotFound
	}
	found := Account{ID: session.accountID}
	for _, known := range f.accounts {
		if known.id == found.ID {
			found.Email = known.email
		}
	}
	return found, nil
}

func (f *fakeStore) DeleteSession(_ context.Context, tokenHash []byte) error {
	delete(f.sessions, string(tokenHash))
	return nil
}

func (f *fakeStore) UpdateProfile(_ context.Context, id, name, bio string) error {
	f.profiles[id] = [2]string{name, bio}
	return nil
}

func (f *fakeStore) ChangePassword(_ context.Context, id, hash string, kept []byte) error {
	for i := range f.accounts {
		if f.accounts[i].id == id {
			f.accounts[i].hash = hash
		}
	}
	for token, session := range f.sessions {
		if session.accountID == id && token != string(kept) {
			delete(f.sessions, token)
		}
	}
	return nil
}

func (f *fakeStore) SampleStudent(context.Context) (string, error) { return "kai", nil }

// fakePasswords is quick, and counts how often it is asked.
type fakePasswords struct{ checks int }

func (*fakePasswords) Hash(password string) string { return "hash of " + password }

func (f *fakePasswords) Matches(hash, password string) bool {
	f.checks++
	return hash == "hash of "+password
}

type clock struct{ time time.Time }

func (c *clock) now() time.Time { return c.time }

func setUp(accounts ...savedAccount) (*Accounts, *fakeStore, *fakePasswords, *clock) {
	store, passwords, clock := newFakeStore(accounts...), &fakePasswords{}, &clock{time.Date(2026, 12, 28, 12, 0, 0, 0, time.UTC)}
	return NewAccounts(store, passwords, clock.now), store, passwords, clock
}

var ana = savedAccount{"ana", "ana@example.com", "hash of right password"}

func wantMistake(t *testing.T, err error, box, want string) {
	t.Helper()
	var mistakes MistakesError
	if !errors.As(err, &mistakes) || mistakes.Mistakes[box] != want {
		t.Errorf("got %v, want %q for %s", err, want, box)
	}
}

func TestSignUpSavesOnlyAHashAndSignsIn(t *testing.T) {
	accounts, store, _, _ := setUp()
	session, err := accounts.SignUp(t.Context(), "1.1.1.1", " Ana ", " ana@example.com ", "right password")
	if err != nil {
		t.Fatal(err)
	}
	if want := (savedAccount{"new", "ana@example.com", "hash of right password"}); len(store.accounts) != 1 || store.accounts[0] != want {
		t.Errorf("saved %v", store.accounts)
	}
	if _, ok := store.sessions[session.Token]; ok {
		t.Error("the token itself was saved")
	}
	if owner, err := accounts.Whose(t.Context(), session.Token); err != nil || owner.ID != "new" {
		t.Errorf("got %v, %v", owner, err)
	}
}

func TestSignUpRefusesMistakesAndTakenEmails(t *testing.T) {
	accounts, store, _, _ := setUp(ana)
	_, err := accounts.SignUp(t.Context(), "1.1.1.1", "", "new@example.com", "right password")
	wantMistake(t, err, "name", "Enter your name.")
	_, err = accounts.SignUp(t.Context(), "1.1.1.1", "Ana", ana.email, "right password")
	wantMistake(t, err, "email", "This email already has an account. Sign in instead.")
	if len(store.accounts) != 1 || len(store.sessions) != 0 {
		t.Error("something was saved anyway")
	}
}

func TestSignIn(t *testing.T) {
	accounts, store, passwords, _ := setUp(ana, savedAccount{"gio", "gio@example.com", ""})
	if _, err := accounts.SignIn(t.Context(), "1.1.1.1", ana.email, "right password"); err != nil {
		t.Fatal(err)
	}
	if len(store.sessions) != 1 {
		t.Errorf("got %d sessions", len(store.sessions))
	}
	// Every refusal looks the same and takes the same work, so none tells which emails exist.
	for name, email := range map[string]string{"wrong password": ana.email, "unknown email": "nobody@example.com", "only uses Google": "gio@example.com"} {
		t.Run(name, func(t *testing.T) {
			passwords.checks = 0
			_, err := accounts.SignIn(t.Context(), "1.1.1.1", email, "wrong password")
			wantMistake(t, err, "password", "The email or password is wrong.")
			if passwords.checks != 1 {
				t.Errorf("checked %d passwords", passwords.checks)
			}
		})
	}
}

func TestGuessingAPasswordHasToWait(t *testing.T) {
	accounts, _, passwords, clock := setUp(ana)
	for range signInsPerPair.times {
		_, err := accounts.SignIn(t.Context(), "1.1.1.1", ana.email, "wrong password")
		wantMistake(t, err, "password", "The email or password is wrong.")
	}
	passwords.checks = 0
	// Also with other capitals, and with the right password.
	if _, err := accounts.SignIn(t.Context(), "1.1.1.1", "ANA@example.com", "right password"); !errors.Is(err, ErrTooMany) {
		t.Errorf("got %v, want ErrTooMany", err)
	}
	if passwords.checks != 0 {
		t.Error("it still checked the password")
	}
	// The real person is elsewhere, and doesn't have to wait for a stranger.
	if _, err := accounts.SignIn(t.Context(), "2.2.2.2", ana.email, "right password"); err != nil {
		t.Errorf("a stranger locked them out: %v", err)
	}
	clock.time = clock.time.Add(signInsPerPair.within)
	if _, err := accounts.SignIn(t.Context(), "1.1.1.1", ana.email, "right password"); err != nil {
		t.Errorf("still has to wait: %v", err)
	}
}

func TestSigningInOftenIsFine(t *testing.T) {
	accounts, _, _, _ := setUp(ana)
	for range signInsPerPair.times * 2 {
		if _, err := accounts.SignIn(t.Context(), "1.1.1.1", ana.email, "right password"); err != nil {
			t.Fatal(err)
		}
	}
}

func TestGuessingFromManyAddressesHasToWaitToo(t *testing.T) {
	accounts, _, _, _ := setUp(ana)
	for i := range signInsPerEmail.times {
		_, err := accounts.SignIn(t.Context(), fmt.Sprint("visitor ", i), ana.email, "wrong password")
		wantMistake(t, err, "password", "The email or password is wrong.")
	}
	if _, err := accounts.SignIn(t.Context(), "yet another", ana.email, "wrong password"); !errors.Is(err, ErrTooMany) {
		t.Errorf("got %v, want ErrTooMany", err)
	}
}

func TestChangePassword(t *testing.T) {
	accounts, store, _, _ := setUp(ana)
	here, _ := accounts.SignIn(t.Context(), "1.1.1.1", ana.email, "right password")
	elsewhere, _ := accounts.SignIn(t.Context(), "2.2.2.2", ana.email, "right password")
	change := func(token, current, next string) error {
		return accounts.ChangePassword(t.Context(), "1.1.1.1", token, current, next)
	}

	wantMistake(t, change(here.Token, "wrong password", "mangoes and rice"), "current", "This isn't your current password.")
	wantMistake(t, change(here.Token, "right password", "short"), "next", "Use at least 10 characters.")
	wantMistake(t, change(here.Token, "right password", "right password"), "next", "Use another password than before.")
	if err := change("made up", "right password", "mangoes and rice"); !errors.Is(err, ErrNotSignedIn) {
		t.Errorf("got %v, want ErrNotSignedIn", err)
	}
	if store.accounts[0] != ana || len(store.sessions) != 2 {
		t.Fatal("something changed anyway")
	}

	if err := change(here.Token, "right password", "mangoes and rice"); err != nil {
		t.Fatal(err)
	}
	if _, err := accounts.Whose(t.Context(), here.Token); err != nil {
		t.Errorf("signed out here too: %v", err)
	}
	if _, err := accounts.Whose(t.Context(), elsewhere.Token); !errors.Is(err, ErrNotSignedIn) {
		t.Errorf("still signed in elsewhere: %v", err)
	}
	_, err := accounts.SignIn(t.Context(), "1.1.1.1", ana.email, "right password")
	wantMistake(t, err, "password", "The email or password is wrong.")
	if _, err := accounts.SignIn(t.Context(), "1.1.1.1", ana.email, "mangoes and rice"); err != nil {
		t.Errorf("the new password doesn't work: %v", err)
	}
}

func TestGuessingTheCurrentPasswordHasToWait(t *testing.T) {
	accounts, _, _, _ := setUp(ana)
	session, _ := accounts.SignIn(t.Context(), "1.1.1.1", ana.email, "right password")
	for range signInsPerPair.times {
		err := accounts.ChangePassword(t.Context(), "1.1.1.1", session.Token, "wrong password", "mangoes and rice")
		wantMistake(t, err, "current", "This isn't your current password.")
	}
	if err := accounts.ChangePassword(t.Context(), "1.1.1.1", session.Token, "right password", "mangoes and rice"); !errors.Is(err, ErrTooMany) {
		t.Errorf("got %v, want ErrTooMany", err)
	}
}

func TestOneAddressCannotMakeEndlessAccounts(t *testing.T) {
	accounts, _, _, _ := setUp(ana)
	for range accountsPerVisitor.times {
		_, err := accounts.SignUp(t.Context(), "1.1.1.1", "Ana", ana.email, "right password")
		wantMistake(t, err, "email", "This email already has an account. Sign in instead.")
	}
	if _, err := accounts.SignUp(t.Context(), "1.1.1.1", "Ben", "ben@example.com", "right password"); !errors.Is(err, ErrTooMany) {
		t.Errorf("got %v, want ErrTooMany", err)
	}
	if _, err := accounts.SignUp(t.Context(), "2.2.2.2", "Ben", "ben@example.com", "right password"); err != nil {
		t.Errorf("someone else has to wait too: %v", err)
	}
}

func TestSessionsEnd(t *testing.T) {
	accounts, _, _, clock := setUp()
	first, _ := accounts.SignInAsSample(t.Context())
	second, _ := accounts.SignInAsSample(t.Context())
	if err := accounts.SignOut(t.Context(), first.Token); err != nil {
		t.Fatal(err)
	}
	if _, err := accounts.Whose(t.Context(), first.Token); !errors.Is(err, ErrNotSignedIn) {
		t.Errorf("got %v after signing out", err)
	}
	if owner, err := accounts.Whose(t.Context(), second.Token); err != nil || owner.ID != "kai" {
		t.Errorf("signing out ended another session: %v", err)
	}
	clock.time = clock.time.Add(sessionLength)
	for _, token := range []string{second.Token, "", "made up"} {
		if _, err := accounts.Whose(t.Context(), token); !errors.Is(err, ErrNotSignedIn) {
			t.Errorf("got %v for %q", err, token)
		}
	}
}

func TestUpdateProfile(t *testing.T) {
	accounts, store, _, _ := setUp()
	session, _ := accounts.SignInAsSample(t.Context())
	changed, err := accounts.UpdateProfile(t.Context(), session.Token, " Kai  Mendoza ", "Sisig")
	if err != nil || changed.Name != "Kai Mendoza" || store.profiles["kai"] != [2]string{"Kai Mendoza", "Sisig"} {
		t.Errorf("got %v, %v and saved %v", changed, err, store.profiles)
	}
	_, err = accounts.UpdateProfile(t.Context(), session.Token, " ", "")
	wantMistake(t, err, "name", "Enter your name.")
	if _, err := accounts.UpdateProfile(t.Context(), "made up", "Eve", ""); !errors.Is(err, ErrNotSignedIn) {
		t.Errorf("got %v, want ErrNotSignedIn", err)
	}
	if len(store.profiles) != 1 || store.profiles["kai"][0] != "Kai Mendoza" {
		t.Errorf("saved %v", store.profiles)
	}
}

func TestLimiterForgetsOldTallies(t *testing.T) {
	limits, start := newLimiter(allowance{times: 1, within: time.Minute}), time.Now()
	limits.take("a", start)
	limits.take("b", start.Add(2*time.Minute))
	if len(limits.tallies) != 1 {
		t.Errorf("still remembers %d", len(limits.tallies))
	}
}
