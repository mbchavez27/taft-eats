//go:build integration

package postgres

import (
	"context"
	"sync"
	"testing"

	"github.com/testcontainers/testcontainers-go"
	"github.com/testcontainers/testcontainers-go/modules/postgres"
)

// startDatabase gives the address of an empty database, only for this test.
func startDatabase(t *testing.T) string {
	t.Helper()
	container, err := postgres.Run(t.Context(), "postgres:18-alpine", postgres.BasicWaitStrategies())
	testcontainers.CleanupContainer(t, container)
	if err != nil {
		t.Fatal(err)
	}
	url, err := container.ConnectionString(t.Context(), "sslmode=disable")
	if err != nil {
		t.Fatal(err)
	}
	return url
}

func TestStore(t *testing.T) {
	url := startDatabase(t)

	// Servers that start at the same moment must not apply a migration twice.
	var starting sync.WaitGroup
	for range 3 {
		starting.Go(func() {
			store, err := Open(context.Background(), url)
			if err != nil {
				t.Error(err)
				return
			}
			store.Close()
		})
	}
	starting.Wait()

	store, err := Open(t.Context(), url)
	if err != nil {
		t.Fatal(err)
	}
	defer store.Close()

	landmarks, err := store.ListLandmarks(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	if len(landmarks) != 8 {
		t.Fatalf("got %d landmarks, want 8", len(landmarks))
	}
	if landmarks[0].ID != "university-mall" || landmarks[7].ID != "st-scholastica" {
		t.Errorf("wrong order: %v", landmarks)
	}
	if campus := landmarks[5]; campus.ID != "dlsu" || !campus.IsCampus || campus.Latitude != 14.5648 || campus.Longitude != 120.9932 {
		t.Errorf("wrong campus: %+v", campus)
	}
}

func TestOpenFailsWithoutDatabase(t *testing.T) {
	if _, err := Open(t.Context(), "postgres://nobody@127.0.0.1:1/nothing?connect_timeout=2"); err == nil {
		t.Error("expected an error")
	}
}
