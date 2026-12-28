// Command admin looks after Taft Eats, for whoever runs the server.
package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"os/signal"
	"syscall"
	"text/tabwriter"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/config"
	"github.com/mbchavez27/taft-eats/server/internal/postgres"
	"github.com/mbchavez27/taft-eats/server/seed"
)

const usage = `use: admin <command>

  list-recent           show the 30 newest restaurants, and who added them
  hide <restaurant>     hide a restaurant from everyone
  unhide <restaurant>   bring it back
  block <account>       keep someone out, and hide everything they posted
  unblock <account>     let them back in, and bring everything back
  seed                  fill an empty database with made-up places, only for developing

A restaurant and an account go by the last part of their web address, such as
"kanto-kusina" in /restaurants/kanto-kusina. Nothing is ever deleted`

const recentCount = 30

// command says whether it needs a restaurant or an account after it.
type command struct {
	needsID bool
	run     func(ctx context.Context, store *postgres.Store, id string) error
}

var commands = map[string]command{
	"list-recent": {false, func(ctx context.Context, store *postgres.Store, _ string) error {
		return listRecent(ctx, store, os.Stdout)
	}},
	"hide": {true, func(ctx context.Context, store *postgres.Store, id string) error {
		return setHidden(ctx, store, id, true)
	}},
	"unhide": {true, func(ctx context.Context, store *postgres.Store, id string) error {
		return setHidden(ctx, store, id, false)
	}},
	"block": {true, func(ctx context.Context, store *postgres.Store, id string) error {
		return setBlocked(ctx, store, id, true)
	}},
	"unblock": {true, func(ctx context.Context, store *postgres.Store, id string) error {
		return setBlocked(ctx, store, id, false)
	}},
	"seed": {false, func(ctx context.Context, store *postgres.Store, _ string) error { return addSamples(ctx, store) }},
}

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run(args []string) error {
	chosen, id, err := parse(args)
	if err != nil {
		return err
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	settings, err := config.Load(os.Getenv)
	if err != nil {
		return fmt.Errorf("read settings: %w", err)
	}
	if args[0] == "seed" && !settings.AllowsSamples() {
		return errors.New("made-up places can't go in the real database. Only use seed where APP_ENV is development or test")
	}
	store, err := postgres.Open(ctx, settings.DatabaseURL())
	if err != nil {
		return err
	}
	defer store.Close()
	return chosen.run(ctx, store, id)
}

func parse(args []string) (command, string, error) {
	if len(args) == 0 {
		return command{}, "", errors.New(usage)
	}
	chosen, isKnown := commands[args[0]]
	switch {
	case isKnown && chosen.needsID && len(args) == 2:
		return chosen, args[1], nil
	case isKnown && !chosen.needsID && len(args) == 1:
		return chosen, "", nil
	}
	return command{}, "", errors.New(usage)
}

func listRecent(ctx context.Context, store *postgres.Store, out io.Writer) error {
	recent, err := store.ListRecent(ctx, recentCount)
	if err != nil {
		return err
	}
	return writeRecent(out, recent)
}

func writeRecent(out io.Writer, recent []postgres.RecentRestaurant) error {
	if len(recent) == 0 {
		_, err := fmt.Fprintln(out, "No restaurants yet.")
		return err
	}
	manila := time.FixedZone("Manila", 8*60*60)
	table := tabwriter.NewWriter(out, 0, 0, 3, ' ', 0)
	// Flush gives back anything that goes wrong before it.
	_, _ = fmt.Fprintln(table, "ADDED\tRESTAURANT\tNAME\tSEEN\tBY\tACCOUNT")
	for _, r := range recent {
		seen, by, account := "yes", r.AccountName, r.AccountID
		switch {
		case r.IsBlocked:
			seen = "no, account blocked"
		case r.IsHidden:
			seen = "no, hidden"
		}
		if account == "" {
			by, account = "nobody", "-"
		}
		_, _ = fmt.Fprintf(table, "%s\t%s\t%s\t%s\t%s\t%s\n", r.AddedAt.In(manila).Format("Jan 2 15:04"), r.ID, r.Name, seen, by, account)
	}
	return table.Flush()
}

func setHidden(ctx context.Context, store *postgres.Store, id string, isHidden bool) error {
	name, err := store.SetHidden(ctx, id, isHidden)
	if errors.Is(err, app.ErrNotFound) {
		return fmt.Errorf("there is no restaurant %q", id)
	}
	if err != nil {
		return err
	}
	if isHidden {
		fmt.Printf("Hid %s. To bring it back: admin unhide %s\n", name, id)
		return nil
	}
	fmt.Printf("%s isn't hidden anymore.\n", name)
	return nil
}

func setBlocked(ctx context.Context, store *postgres.Store, id string, isBlocked bool) error {
	name, err := store.SetBlocked(ctx, id, isBlocked)
	if errors.Is(err, app.ErrNotFound) {
		return fmt.Errorf("there is no account %q", id)
	}
	if err != nil {
		return err
	}
	if isBlocked {
		fmt.Printf("Blocked %s and hid everything they posted. To undo both: admin unblock %s\n", name, id)
		return nil
	}
	fmt.Printf("%s can sign in again, and what they posted is back.\n", name)
	return nil
}

func addSamples(ctx context.Context, store *postgres.Store) error {
	samples, err := seed.Load()
	if err != nil {
		return err
	}
	err = store.AddSamples(ctx, samples)
	// Running it again is fine.
	if errors.Is(err, postgres.ErrNotEmpty) {
		fmt.Println("The database already has places, so nothing changed.")
		return nil
	}
	if err != nil {
		return fmt.Errorf("add samples: %w", err)
	}
	fmt.Printf("Added %d places, %d students and %d reviews.\n", len(samples.Restaurants), len(samples.Accounts), len(samples.Reviews))
	return nil
}
