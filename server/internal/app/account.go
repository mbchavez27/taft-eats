package app

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"errors"
	"strings"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/domain/account"
)

// How long someone stays signed in.
const sessionLength = 30 * 24 * time.Hour

// Account is someone's own view of themselves, also what is private. Student is for everyone else.
type Account struct {
	ID    string
	Name  string
	Email string
	// How they sign in, "Google" or "Email".
	Method string
	// Can be empty.
	Bio string
	// What their school badge says, or empty.
	School string
}

// Session proves who someone is. Only their browser gets the token.
type Session struct {
	Token     string
	ExpiresAt time.Time
}

var (
	// ErrNotSignedIn means that the session is missing, over or made up.
	ErrNotSignedIn = errors.New("not signed in")
	// ErrTooMany means that someone has to wait.
	ErrTooMany = errors.New("too many tries")
	// ErrBlocked means that this person may not come in anymore.
	ErrBlocked = errors.New("blocked")
	// ErrEmailTaken means that another account has this email.
	ErrEmailTaken = errors.New("email taken")
)

// MistakesError is what someone has to fix in a form, by box.
type MistakesError struct{ Mistakes account.Mistakes }

func (e MistakesError) Error() string { return "mistakes in a form" }

// AccountStore is what accounts need from the database.
type AccountStore interface {
	// AddAccount gives the new id, or ErrEmailTaken.
	AddAccount(ctx context.Context, name, email, passwordHash string) (string, error)
	// FindPassword gives ErrNotFound without such an account. The hash is empty when they only use Google.
	FindPassword(ctx context.Context, email string) (id, passwordHash string, err error)
	AddSession(ctx context.Context, tokenHash []byte, accountID string, now, expiresAt time.Time) error
	// FindAccountOfSession gives ErrNotFound when it is over.
	FindAccountOfSession(ctx context.Context, tokenHash []byte, now time.Time) (Account, error)
	DeleteSession(ctx context.Context, tokenHash []byte) error
	UpdateProfile(ctx context.Context, accountID, name, bio string) error
	// ChangePassword also ends every other session of the account.
	ChangePassword(ctx context.Context, accountID, passwordHash string, keptTokenHash []byte) error
	// SampleStudent gives the id of the made-up student who stands in for Google.
	SampleStudent(ctx context.Context) (string, error)
}

// Passwords makes and checks hashes.
type Passwords interface {
	Hash(password string) string
	Matches(hash, password string) bool
}

// Accounts lets people in and out.
type Accounts struct {
	store     AccountStore
	passwords Passwords
	now       func() time.Time
	// Checked for emails nobody has, so the time it takes doesn't tell which ones exist.
	nobodysHash string

	signInsPerPair     *limiter
	signInsPerEmail    *limiter
	signInsPerVisitor  *limiter
	accountsPerVisitor *limiter
}

// NewAccounts makes one for the whole server to share.
func NewAccounts(store AccountStore, passwords Passwords, now func() time.Time) *Accounts {
	return &Accounts{
		store:              store,
		passwords:          passwords,
		now:                now,
		nobodysHash:        passwords.Hash(rand.Text()),
		signInsPerPair:     newLimiter(signInsPerPair),
		signInsPerEmail:    newLimiter(signInsPerEmail),
		signInsPerVisitor:  newLimiter(signInsPerVisitor),
		accountsPerVisitor: newLimiter(accountsPerVisitor),
	}
}

// SignUp makes an account and signs it in. The visitor is the address of their internet connection.
func (a *Accounts) SignUp(ctx context.Context, visitor, name, email, password string) (Session, error) {
	name, email, mistakes := account.ReadSignUp(name, email, password)
	if len(mistakes) > 0 {
		return Session{}, MistakesError{mistakes}
	}
	if !a.accountsPerVisitor.take(visitor, a.now()) {
		return Session{}, ErrTooMany
	}
	id, err := a.store.AddAccount(ctx, name, email, a.passwords.Hash(password))
	if errors.Is(err, ErrEmailTaken) {
		return Session{}, MistakesError{account.Mistakes{"email": "This email already has an account. Sign in instead."}}
	}
	if err != nil {
		return Session{}, err
	}
	return a.start(ctx, id)
}

// SignIn never says whether the email or the password was wrong.
func (a *Accounts) SignIn(ctx context.Context, visitor, email, password string) (Session, error) {
	email, mistakes := account.ReadSignIn(email, password)
	if len(mistakes) > 0 {
		return Session{}, MistakesError{mistakes}
	}
	if !a.signInsPerVisitor.take(visitor, a.now()) || !a.mayGuess(visitor, email) {
		return Session{}, ErrTooMany
	}
	id, hash, err := a.store.FindPassword(ctx, email)
	if err != nil && !errors.Is(err, ErrNotFound) {
		return Session{}, err
	}
	hasPassword := err == nil && hash != ""
	if !hasPassword {
		hash = a.nobodysHash
	}
	if matches := a.passwords.Matches(hash, password); !matches || !hasPassword {
		return Session{}, MistakesError{account.Mistakes{"password": "The email or password is wrong."}} //nolint:gosec // Words for a form, not a password.
	}
	a.signInsPerPair.forget(pairOf(visitor, email))
	return a.start(ctx, id)
}

// mayGuess counts one more try at the password of an email. A try that is refused for its address doesn't count
// against the email, or one stranger could still lock out everyone.
func (a *Accounts) mayGuess(visitor, email string) bool {
	return a.signInsPerPair.take(pairOf(visitor, email), a.now()) && a.signInsPerEmail.take(strings.ToLower(email), a.now())
}

func pairOf(visitor, email string) string { return visitor + " " + strings.ToLower(email) }

// SignInAsSample stands in for Google while developing. The real site must never offer it.
func (a *Accounts) SignInAsSample(ctx context.Context) (Session, error) {
	id, err := a.store.SampleStudent(ctx)
	if err != nil {
		return Session{}, err
	}
	return a.start(ctx, id)
}

func (a *Accounts) start(ctx context.Context, accountID string) (Session, error) {
	now := a.now()
	session := Session{Token: rand.Text(), ExpiresAt: now.Add(sessionLength)}
	return session, a.store.AddSession(ctx, hashOf(session.Token), accountID, now, session.ExpiresAt)
}

// SignOut ends one session. The same person can still be signed in on another device.
func (a *Accounts) SignOut(ctx context.Context, token string) error {
	return a.store.DeleteSession(ctx, hashOf(token))
}

// Whose gives the account of a session, or ErrNotSignedIn.
func (a *Accounts) Whose(ctx context.Context, token string) (Account, error) {
	if token == "" {
		return Account{}, ErrNotSignedIn
	}
	found, err := a.store.FindAccountOfSession(ctx, hashOf(token), a.now())
	if errors.Is(err, ErrNotFound) {
		return Account{}, ErrNotSignedIn
	}
	return found, err
}

// UpdateProfile changes what people can edit themselves. Only ever of whoever the session belongs to.
func (a *Accounts) UpdateProfile(ctx context.Context, token, name, bio string) (Account, error) {
	owner, err := a.Whose(ctx, token)
	if err != nil {
		return Account{}, err
	}
	name, bio, mistakes := account.ReadProfile(name, bio)
	if len(mistakes) > 0 {
		return Account{}, MistakesError{mistakes}
	}
	owner.Name, owner.Bio = name, bio
	return owner, a.store.UpdateProfile(ctx, owner.ID, name, bio)
}

// ChangePassword asks for the current one, so someone who finds an open phone can't take the account. It signs out
// every other device, in case that is why they change it.
func (a *Accounts) ChangePassword(ctx context.Context, visitor, token, current, next string) error {
	owner, err := a.Whose(ctx, token)
	if err != nil {
		return err
	}
	if mistakes := account.ReadNewPassword(current, next, owner.Name, owner.Email); len(mistakes) > 0 {
		return MistakesError{mistakes}
	}
	if !a.mayGuess(visitor, owner.Email) {
		return ErrTooMany
	}
	_, hash, err := a.store.FindPassword(ctx, owner.Email)
	if err != nil {
		return err
	}
	// Someone who only uses Google has no password to change.
	if hash == "" || !a.passwords.Matches(hash, current) {
		return MistakesError{account.Mistakes{"current": "This isn't your current password."}}
	}
	a.signInsPerPair.forget(pairOf(visitor, owner.Email))
	return a.store.ChangePassword(ctx, owner.ID, a.passwords.Hash(next), hashOf(token))
}

// hashOf needs no slow hash like a password does, because nobody can guess a random token.
func hashOf(token string) []byte {
	hash := sha256.Sum256([]byte(token))
	return hash[:]
}
