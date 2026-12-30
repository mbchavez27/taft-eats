// Package config reads the settings of the server from the environment.
package config

import (
	"errors"
	"fmt"
	"net/url"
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
	photos      Photos
}

// Photos is where the files of photos go: in a folder, or in S3 when there is none.
type Photos struct {
	Folder string
	S3     S3
}

// S3 is a bucket at Cloudflare R2, or anyone else who speaks S3.
type S3 struct{ Endpoint, Region, Bucket, AccessKey, SecretKey string }

// Load reads every setting, and reports all the wrong ones at once.
func Load(getenv func(string) string) (Config, error) {
	port, portErr := readPort(getenv("PORT"))
	environment, environmentErr := readEnvironment(getenv("APP_ENV"))
	photos, photosErr := readPhotos(getenv)
	databaseURL := getenv("DATABASE_URL")
	var databaseErr error
	if databaseURL == "" {
		databaseErr = errors.New("DATABASE_URL is missing")
	}
	if err := errors.Join(databaseErr, environmentErr, portErr, photosErr); err != nil {
		return Config{}, err
	}
	return Config{databaseURL: databaseURL, environment: environment, port: port, photos: photos}, nil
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

func readPhotos(getenv func(string) string) (Photos, error) {
	switch store := getenv("PHOTO_STORE"); store {
	case "", "disk":
		folder := getenv("PHOTO_DIR")
		if folder == "" {
			return Photos{}, errors.New("PHOTO_DIR is missing")
		}
		return Photos{Folder: folder}, nil
	case "s3":
		return readS3(getenv)
	default:
		return Photos{}, fmt.Errorf("PHOTO_STORE must be disk or s3, not %q", store)
	}
}

func readS3(getenv func(string) string) (Photos, error) {
	s3 := S3{
		Endpoint: getenv("S3_ENDPOINT"), Region: getenv("S3_REGION"), Bucket: getenv("S3_BUCKET"),
		AccessKey: getenv("S3_ACCESS_KEY"), SecretKey: getenv("S3_SECRET_KEY"),
	}
	if s3.Region == "" {
		// What Cloudflare R2 wants. Others need their own.
		s3.Region = "auto"
	}
	var errs []error
	if endpoint, err := url.Parse(s3.Endpoint); err != nil || endpoint.Host == "" || endpoint.Scheme != "https" && endpoint.Scheme != "http" {
		errs = append(errs, errors.New("S3_ENDPOINT must be a web address, such as https://example.r2.cloudflarestorage.com"))
	}
	for name, value := range map[string]string{"S3_BUCKET": s3.Bucket, "S3_ACCESS_KEY": s3.AccessKey, "S3_SECRET_KEY": s3.SecretKey} {
		if value == "" {
			errs = append(errs, fmt.Errorf("%s is missing", name))
		}
	}
	return Photos{S3: s3}, errors.Join(errs...)
}

// DatabaseURL has the password in it, so never log it.
func (c Config) DatabaseURL() string { return c.databaseURL }

// AllowsSamples says whether made-up places and people may be used. Never on the real site.
func (c Config) AllowsSamples() bool { return c.environment != production }

// Photos has keys in it, so never log it.
func (c Config) Photos() Photos { return c.photos }

// Address is where the server listens.
func (c Config) Address() string { return fmt.Sprintf(":%d", c.port) }
