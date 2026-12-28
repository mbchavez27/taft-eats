package config

import (
	"maps"
	"strings"
	"testing"
)

func env(values map[string]string) func(string) string {
	return func(name string) string {
		if value, ok := values[name]; ok || name != "PHOTO_DIR" {
			return value
		}
		return "/photos"
	}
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
	_, err := Load(env(map[string]string{"PORT": "web", "PHOTO_STORE": "s3"}))
	if err == nil {
		t.Fatal("expected an error")
	}
	for _, setting := range []string{"DATABASE_URL", "PORT", "S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY", "S3_SECRET_KEY"} {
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

func TestLoadPhotos(t *testing.T) {
	s3 := map[string]string{"PHOTO_STORE": "s3", "S3_ENDPOINT": "https://r2.example", "S3_BUCKET": "photos", "S3_ACCESS_KEY": "key", "S3_SECRET_KEY": "secret"}
	with := func(name, value string) map[string]string {
		changed := maps.Clone(s3)
		changed[name] = value
		return changed
	}
	bucket := S3{Endpoint: "https://r2.example", Region: "auto", Bucket: "photos", AccessKey: "key", SecretKey: "secret"}
	elsewhere := bucket
	elsewhere.Region = "ap-southeast-1"
	tests := map[string]struct {
		env  map[string]string
		want Photos
		ok   bool
	}{
		"in a folder without a choice": {map[string]string{}, Photos{Folder: "/photos"}, true},
		"in a folder":                  {map[string]string{"PHOTO_STORE": "disk", "PHOTO_DIR": "/data"}, Photos{Folder: "/data"}, true},
		"without a folder":             {map[string]string{"PHOTO_DIR": ""}, Photos{}, false},
		"in S3":                        {s3, Photos{S3: bucket}, true},
		"in S3 somewhere else":         {with("S3_REGION", "ap-southeast-1"), Photos{S3: elsewhere}, true},
		"without a key":                {with("S3_SECRET_KEY", ""), Photos{}, false},
		"without https://":             {with("S3_ENDPOINT", "r2.example"), Photos{}, false},
		"somewhere unknown":            {map[string]string{"PHOTO_STORE": "S3"}, Photos{}, false},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			settings := maps.Clone(test.env)
			settings["DATABASE_URL"] = "postgres://db"
			got, err := Load(env(settings))
			if (err == nil) != test.ok || got.Photos() != test.want {
				t.Errorf("got %+v, %v", got.Photos(), err)
			}
		})
	}
}
