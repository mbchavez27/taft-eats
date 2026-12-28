// Command admin looks after the database of Taft Eats, for whoever runs the server.
package main

import (
	"context"
	"errors"
	"fmt"
	"os"
	"os/signal"
	"syscall"

	"github.com/mbchavez27/taft-eats/server/internal/config"
	"github.com/mbchavez27/taft-eats/server/internal/postgres"
	"github.com/mbchavez27/taft-eats/server/seed"
)

const usage = `use: admin <command>

  seed   fill an empty database with made-up places, only for developing`

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run(args []string) error {
	if len(args) != 1 || args[0] != "seed" {
		return errors.New(usage)
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	settings, err := config.Load(os.Getenv)
	if err != nil {
		return fmt.Errorf("read settings: %w", err)
	}
	if !settings.AllowsSamples() {
		return errors.New("made-up places can't go in the real database. Only use seed where APP_ENV is development or test")
	}
	samples, err := seed.Load()
	if err != nil {
		return err
	}
	store, err := postgres.Open(ctx, settings.DatabaseURL())
	if err != nil {
		return err
	}
	defer store.Close()

	err = store.AddSamples(ctx, samples)
	// Running it again is fine.
	if errors.Is(err, postgres.ErrNotEmpty) {
		fmt.Println("The database already has places or people, so nothing changed.")
		return nil
	}
	if err != nil {
		return fmt.Errorf("add samples: %w", err)
	}
	fmt.Printf("Added %d places, %d students and %d reviews.\n", len(samples.Restaurants), len(samples.Accounts), len(samples.Reviews))
	return nil
}
