//go:build integration

// Package testdb gives integration tests a real database that nobody else uses. Only ever get one from here:
// it never reads DATABASE_URL, so a test can't reach the database of a person or of the real site.
package testdb

import (
	"os"
	"testing"

	"github.com/testcontainers/testcontainers-go"
	"github.com/testcontainers/testcontainers-go/modules/postgres"
)

// Where Docker is for its own containers. On a Mac, that isn't where it is for us.
const socketSetting = "TESTCONTAINERS_DOCKER_SOCKET_OVERRIDE"

func init() {
	if os.Getenv(socketSetting) == "" {
		if err := os.Setenv(socketSetting, "/var/run/docker.sock"); err != nil {
			panic(err)
		}
	}
}

// Start gives the address of a new, empty database in its own container, which is gone after the test.
func Start(t *testing.T) string {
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
