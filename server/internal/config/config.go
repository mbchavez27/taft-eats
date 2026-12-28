// Package config reads the settings of the server from the environment.
package config

import (
	"errors"
	"fmt"
	"strconv"
)

const defaultPort = 8080

// Where the server runs.
const (
	development = "development"
	test        = "test"
	production  = "production"
)

// Config is only made by Load, so it is always complete.
type Config struct {
	databaseURL string
	environment string
	port        int
}

// Load reads every setting, and reports all the wrong ones at once.
func Load(getenv func(string) string) (Config, error) {
	port, portErr := readPort(getenv("PORT"))
	environment, environmentErr := readEnvironment(getenv("APP_ENV"))
	databaseURL := getenv("DATABASE_URL")
	var databaseErr error
	if databaseURL == "" {
		databaseErr = errors.New("DATABASE_URL is missing")
	}
	if err := errors.Join(databaseErr, environmentErr, portErr); err != nil {
		return Config{}, err
	}
	return Config{databaseURL: databaseURL, environment: environment, port: port}, nil
}

// readEnvironment takes the strictest one when nobody says, so forgetting it is safe.
func readEnvironment(text string) (string, error) {
	switch text {
	case "":
		return production, nil
	case development, test, production:
		return text, nil
	}
	return "", fmt.Errorf("APP_ENV must be %s, %s or %s, not %q", development, test, production, text)
}

func readPort(text string) (int, error) {
	if text == "" {
		return defaultPort, nil
	}
	port, err := strconv.Atoi(text)
	if err != nil || port < 1 || port > 65535 {
		return 0, fmt.Errorf("PORT must be from 1 to 65535, not %q", text)
	}
	return port, nil
}

// DatabaseURL has the password in it, so never log it.
func (c Config) DatabaseURL() string { return c.databaseURL }

// AllowsSamples says whether made-up places and people may be used. Never on the real site.
func (c Config) AllowsSamples() bool { return c.environment != production }

// Address is where the server listens.
func (c Config) Address() string { return fmt.Sprintf(":%d", c.port) }
