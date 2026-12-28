package config

import (
	"strings"
	"testing"
)

func env(values map[string]string) func(string) string {
	return func(name string) string { return values[name] }
}

func TestLoad(t *testing.T) {
	tests := map[string]struct {
		port    string
		address string
	}{
		"uses 8080 without a port": {port: "", address: ":8080"},
		"uses the given port":      {port: "9000", address: ":9000"},
		"takes the highest port":   {port: "65535", address: ":65535"},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			got, err := Load(env(map[string]string{"DATABASE_URL": "postgres://db", "PORT": test.port}))
			if err != nil {
				t.Fatal(err)
			}
			if got.Address() != test.address || got.DatabaseURL() != "postgres://db" {
				t.Errorf("got %q and %q", got.Address(), got.DatabaseURL())
			}
		})
	}
}

func TestLoadRefusesWrongPorts(t *testing.T) {
	for _, port := range []string{"0", "65536", "-1", "web"} {
		t.Run(port, func(t *testing.T) {
			if _, err := Load(env(map[string]string{"DATABASE_URL": "postgres://db", "PORT": port})); err == nil {
				t.Error("expected an error")
			}
		})
	}
}

func TestLoadReportsEverythingWrongAtOnce(t *testing.T) {
	_, err := Load(env(map[string]string{"PORT": "web"}))
	if err == nil {
		t.Fatal("expected an error")
	}
	for _, setting := range []string{"DATABASE_URL", "PORT"} {
		if !strings.Contains(err.Error(), setting) {
			t.Errorf("%q doesn't mention %s", err, setting)
		}
	}
}

func TestOnlySafePlacesTakeSamples(t *testing.T) {
	tests := map[string]bool{"development": true, "test": true, "production": false, "": false}
	for environment, want := range tests {
		t.Run("in "+environment, func(t *testing.T) {
			got, err := Load(env(map[string]string{"DATABASE_URL": "postgres://db", "APP_ENV": environment}))
			if err != nil {
				t.Fatal(err)
			}
			if got.AllowsSamples() != want {
				t.Errorf("got %v, want %v", got.AllowsSamples(), want)
			}
		})
	}
}

func TestLoadRefusesUnknownEnvironments(t *testing.T) {
	if _, err := Load(env(map[string]string{"DATABASE_URL": "postgres://db", "APP_ENV": "prod"})); err == nil {
		t.Error("expected an error")
	}
}
