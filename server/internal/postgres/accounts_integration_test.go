//go:build integration

package postgres

import (
	"errors"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/testdb"
)

func TestAccounts(t *testing.T) {
	t.Parallel()
	ctx := t.Context()
	store, err := Open(ctx, testdb.Start(t))
	if err != nil {
		t.Fatal(err)
	}
	defer store.Close()

	// Twenty people want the same email at the same moment, with other capitals.
	var added, taken atomic.Int32
	var signingUp sync.WaitGroup
	for i := range 20 {
		signingUp.Go(func() {
			_, err := store.AddAccount(ctx, "Ana", []string{"ana@dlsu.edu.ph", "ANA@dlsu.edu.ph"}[i%2], "hash")
			if err == nil {
				added.Add(1)
			} else if errors.Is(err, app.ErrEmailTaken) {
				taken.Add(1)
			} else {
				t.Error(err)
			}
		})
	}
	signingUp.Wait()
	if added.Load() != 1 || taken.Load() != 19 {
		t.Fatalf("%d got the email and %d were refused", added.Load(), taken.Load())
	}

	id, hash, err := store.FindPassword(ctx, "Ana@DLSU.edu.ph")
	if err != nil || hash != "hash" {
		t.Fatalf("got %q, %v", hash, err)
	}
	if _, _, err := store.FindPassword(ctx, "nobody@example.com"); !errors.Is(err, app.ErrNotFound) {
		t.Errorf("got %v, want ErrNotFound", err)
	}

	now := time.Now()
	token, old := []byte("token"), []byte("old")
	if err := store.AddSession(ctx, old, id, now.Add(-2*time.Hour), now.Add(-time.Hour)); err != nil {
		t.Fatal(err)
	}
	if err := store.AddSession(ctx, token, id, now, now.Add(time.Hour)); err != nil {
		t.Fatal(err)
	}
	var left int
	if err := store.pool.QueryRow(ctx, "SELECT count(*) FROM sessions").Scan(&left); err != nil || left != 1 {
		t.Errorf("%d sessions left, %v", left, err)
	}

	if err := store.UpdateProfile(ctx, id, "Ana Cruz", "Sisig"); err != nil {
		t.Fatal(err)
	}
	// Without a badge, because nobody confirmed the email.
	want := app.Account{ID: id, Name: "Ana Cruz", Email: emailOf(t, store, id), Method: "Email", Bio: "Sisig"}
	if got, err := store.FindAccountOfSession(ctx, token, now); err != nil || got != want {
		t.Errorf("got %+v, %v", got, err)
	}
	if _, err := store.FindAccountOfSession(ctx, token, now.Add(time.Hour)); !errors.Is(err, app.ErrNotFound) {
		t.Errorf("got %v for a session that is over", err)
	}
	// A new password ends their other sessions, and nobody else's.
	stranger, err := store.AddAccount(ctx, "Ben", "ben@example.com", "hash")
	if err != nil {
		t.Fatal(err)
	}
	for other, owner := range map[string]string{"other": id, "stranger": stranger} {
		if err := store.AddSession(ctx, []byte(other), owner, now, now.Add(time.Hour)); err != nil {
			t.Fatal(err)
		}
	}
	if err := store.ChangePassword(ctx, id, "new hash", token); err != nil {
		t.Fatal(err)
	}
	if _, hash, err := store.FindPassword(ctx, "ana@dlsu.edu.ph"); err != nil || hash != "new hash" {
		t.Errorf("got %q, %v", hash, err)
	}
	if _, hash, err := store.FindPassword(ctx, "ben@example.com"); err != nil || hash != "hash" {
		t.Errorf("changed the password of someone else: %q, %v", hash, err)
	}
	for session, wantErr := range map[string]error{"token": nil, "stranger": nil, "other": app.ErrNotFound} {
		if _, err := store.FindAccountOfSession(ctx, []byte(session), now); !errors.Is(err, wantErr) {
			t.Errorf("got %v for session %q, want %v", err, session, wantErr)
		}
	}
	if err := store.DeleteSession(ctx, token); err != nil {
		t.Fatal(err)
	}
	if _, err := store.FindAccountOfSession(ctx, token, now); !errors.Is(err, app.ErrNotFound) {
		t.Errorf("got %v after signing out", err)
	}

	kai, err := store.SampleStudent(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if again, err := store.SampleStudent(ctx); err != nil || again != kai {
		t.Errorf("got %q, then %q, %v", kai, again, err)
	}
	if err := store.AddSession(ctx, token, kai, now, now.Add(time.Hour)); err != nil {
		t.Fatal(err)
	}
	if got, err := store.FindAccountOfSession(ctx, token, now); err != nil || got.Method != "Google" || got.School != "DLSU" {
		t.Errorf("got %+v, %v", got, err)
	}
}

// emailOf gives the email the way the winner typed it.
func emailOf(t *testing.T, store *Store, id string) string {
	t.Helper()
	var email string
	if err := store.pool.QueryRow(t.Context(), "SELECT email FROM accounts WHERE id = $1", id).Scan(&email); err != nil {
		t.Fatal(err)
	}
	return email
}
