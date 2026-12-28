// Command api runs the server of Taft Eats.
package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/config"
	"github.com/mbchavez27/taft-eats/server/internal/httpapi"
	"github.com/mbchavez27/taft-eats/server/internal/password"
	"github.com/mbchavez27/taft-eats/server/internal/photostore"
	"github.com/mbchavez27/taft-eats/server/internal/picture"
	"github.com/mbchavez27/taft-eats/server/internal/postgres"
)

const (
	startTimeout = time.Minute
	// Docker kills a program 10 seconds after asking it to stop.
	stopTimeout  = 8 * time.Second
	cleanUpPause = time.Hour
)

func main() {
	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	if err := run(log); err != nil {
		log.Error("server stopped", "error", err)
		os.Exit(1)
	}
}

func run(log *slog.Logger) error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	settings, err := config.Load(os.Getenv)
	if err != nil {
		return fmt.Errorf("read settings: %w", err)
	}

	startCtx, cancel := context.WithTimeout(ctx, startTimeout)
	defer cancel()
	store, err := postgres.Open(startCtx, settings.DatabaseURL())
	if err != nil {
		return err
	}
	defer store.Close()

	accounts := app.NewAccounts(store, password.NewHasher(), time.Now)
	posting := app.NewPosting(store, accounts, time.Now)
	files, err := openPhotoFiles(settings.Photos())
	if err != nil {
		return err
	}
	photos := app.NewPhotos(store, files, picture.NewCutter(), accounts, time.Now)
	go cleanUp(ctx, log, photos)
	options := httpapi.Options{SecureCookies: !settings.AllowsSamples(), SampleSignIn: settings.AllowsSamples()}

	return serve(ctx, log, &http.Server{
		Addr:              settings.Address(),
		Handler:           httpapi.New(store, accounts, posting, photos, options, log),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       2 * time.Minute,
		ErrorLog:          slog.NewLogLogger(log.Handler(), slog.LevelError),
	})
}

func openPhotoFiles(settings config.Photos) (app.PhotoFiles, error) {
	if settings.Folder != "" {
		return photostore.OpenDisk(settings.Folder)
	}
	return photostore.OpenS3(photostore.S3Settings(settings.S3))
}

// cleanUp throws away photos that nobody used, now and every hour.
func cleanUp(ctx context.Context, log *slog.Logger, photos *app.Photos) {
	for ctx.Err() == nil {
		removed, err := photos.RemoveForgotten(ctx)
		if err != nil && ctx.Err() == nil {
			log.Error("photos not cleaned up", "removed", removed, "error", err)
		} else if removed > 0 {
			log.Info("unused photos removed", "removed", removed)
		}
		select {
		case <-ctx.Done():
		case <-time.After(cleanUpPause):
		}
	}
}

// serve runs until it is asked to stop, then finishes the requests it already has.
func serve(ctx context.Context, log *slog.Logger, server *http.Server) error {
	failed := make(chan error, 1)
	go func() { failed <- server.ListenAndServe() }()
	log.Info("server started", "address", server.Addr)

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}

	stopCtx, cancel := context.WithTimeout(context.Background(), stopTimeout)
	defer cancel()
	if err := server.Shutdown(stopCtx); err != nil {
		return fmt.Errorf("stop: %w", err)
	}
	if err := <-failed; !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	log.Info("server stopped")
	return nil
}
