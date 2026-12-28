// Package config reads the settings of the server from the environment.
package config

import (
	"errors"
	"fmt"
	"strconv"
)

const defaultPort = 8080

// Config is only made by Load, so it is always complete.
type Config struct {
	databaseURL string
	port        int
}

// Load reads every setting, and reports all the wrong ones at once.
func Load(getenv func(string) string) (Config, error) {
	port, portErr := readPort(getenv("PORT"))
	databaseURL := getenv("DATABASE_URL")
	var databaseErr error
	if databaseURL == "" {
		databaseErr = errors.New("DATABASE_URL is missing")
	}
	if err := errors.Join(databaseErr, portErr); err != nil {
		return Config{}, err
	}
	return Config{databaseURL: databaseURL, port: port}, nil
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

// Address is where the server listens.
func (c Config) Address() string { return fmt.Sprintf(":%d", c.port) }
