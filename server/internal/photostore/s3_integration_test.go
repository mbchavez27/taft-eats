//go:build integration

package photostore

import (
	"testing"

	"github.com/minio/minio-go/v7"
	"github.com/testcontainers/testcontainers-go"
	"github.com/testcontainers/testcontainers-go/wait"
)

// A storage of its own that speaks S3, only for this test. Never one from the settings.
func TestS3(t *testing.T) {
	t.Parallel()
	ctx := t.Context()
	storage, err := testcontainers.Run(ctx, "versity/versitygw:v1.0.20",
		testcontainers.WithEnv(map[string]string{"ROOT_ACCESS_KEY": "test", "ROOT_SECRET_KEY": "only-for-this-test"}),
		testcontainers.WithExposedPorts("7070/tcp"),
		testcontainers.WithCmd("posix", "/tmp"),
		testcontainers.WithWaitStrategy(wait.ForListeningPort("7070/tcp")),
	)
	testcontainers.CleanupContainer(t, storage)
	if err != nil {
		t.Fatal(err)
	}
	address, err := storage.PortEndpoint(ctx, "7070/tcp", "http")
	if err != nil {
		t.Fatal(err)
	}
	settings := S3Settings{Endpoint: address, Region: "us-east-1", Bucket: "photos", AccessKey: "test", SecretKey: "only-for-this-test"}
	files, err := OpenS3(settings)
	if err != nil {
		t.Fatal(err)
	}
	if err := files.client.MakeBucket(ctx, settings.Bucket, minio.MakeBucketOptions{}); err != nil {
		t.Fatal(err)
	}
	checkFiles(t, files)

	settings.SecretKey = "wrong"
	stranger, err := OpenS3(settings)
	if err != nil {
		t.Fatal(err)
	}
	if err := stranger.Save(ctx, "one/small.jpg", []byte("small")); err == nil {
		t.Error("saved with the wrong key")
	}
}
