package main

import (
	"strings"
	"testing"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/postgres"
)

func TestParse(t *testing.T) {
	for args, id := range map[string]string{"list-recent": "", "seed": "", "hide kanto": "kanto", "unhide kanto": "kanto", "block ana": "ana", "unblock ana": "ana"} {
		if _, got, err := parse(strings.Fields(args)); err != nil || got != id {
			t.Errorf("%q: got %q, %v", args, got, err)
		}
	}
	// A command that is typed wrong must never do half of something.
	for _, args := range []string{"", "delete kanto", "hide", "hide kanto kusina", "seed now", "list-recent 5"} {
		if _, _, err := parse(strings.Fields(args)); err == nil || err.Error() != usage {
			t.Errorf("%q: got %v", args, err)
		}
	}
}

func TestWriteRecent(t *testing.T) {
	// Already the next day in Manila.
	at := time.Date(2026, 12, 28, 17, 5, 0, 0, time.UTC)
	var out strings.Builder
	err := writeRecent(&out, []postgres.RecentRestaurant{
		{ID: "a", Name: "A", AddedAt: at, AccountID: "1", AccountName: "Ana R."},
		{ID: "b", Name: "B", AddedAt: at, AccountID: "1", AccountName: "Ana R.", IsHidden: true, IsBlocked: true},
		{ID: "c", Name: "C", AddedAt: at, IsHidden: true},
	})
	want := `ADDED          RESTAURANT   NAME   SEEN                  BY       ACCOUNT
Dec 29 01:05   a            A      yes                   Ana R.   1
Dec 29 01:05   b            B      no, account blocked   Ana R.   1
Dec 29 01:05   c            C      no, hidden            nobody   -
`
	if err != nil || out.String() != want {
		t.Errorf("got %v\n%s", err, out.String())
	}
	out.Reset()
	if err := writeRecent(&out, nil); err != nil || out.String() != "No restaurants yet.\n" {
		t.Errorf("got %q, %v", out.String(), err)
	}
}
