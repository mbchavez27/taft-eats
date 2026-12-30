package photostore

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"net/url"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"

	"github.com/mbchavez27/taft-eats/server/internal/app"
)

// S3 keeps everything in one bucket, at Cloudflare R2 or anyone else who speaks S3.
type S3 struct {
	client *minio.Client
	bucket string
}

// S3Settings is where the bucket is, and how to get in.
type S3Settings struct {
	// Such as https://example.r2.cloudflarestorage.com
	Endpoint             string
	Region               string
	Bucket               string
	AccessKey, SecretKey string
}

// OpenS3 doesn't connect yet.
func OpenS3(settings S3Settings) (*S3, error) {
	endpoint, err := url.Parse(settings.Endpoint)
	if err != nil {
		return nil, fmt.Errorf("read the address of the photo storage: %w", err)
	}
	client, err := minio.New(endpoint.Host, &minio.Options{
		Creds:        credentials.NewStaticV4(settings.AccessKey, settings.SecretKey, ""),
		Secure:       endpoint.Scheme == "https",
		Region:       settings.Region,
		BucketLookup: minio.BucketLookupPath,
	})
	if err != nil {
		return nil, fmt.Errorf("open the photo storage: %w", err)
	}
	return &S3{client: client, bucket: settings.Bucket}, nil
}

// Save replaces a file with the same name.
func (s *S3) Save(ctx context.Context, name string, content []byte) error {
	_, err := s.client.PutObject(ctx, s.bucket, name, bytes.NewReader(content), int64(len(content)), minio.PutObjectOptions{ContentType: "image/jpeg"})
	return err
}

// Open gives app.ErrNotFound without such a file.
func (s *S3) Open(ctx context.Context, name string) (io.ReadCloser, error) {
	file, err := s.client.GetObject(ctx, s.bucket, name, minio.GetObjectOptions{})
	if err != nil {
		return nil, err
	}
	// Nothing is asked before this.
	if _, err := file.Stat(); err != nil {
		_ = file.Close()
		if minio.ToErrorResponse(err).Code == minio.NoSuchKey {
			return nil, app.ErrNotFound
		}
		return nil, err
	}
	return file, nil
}

// Remove is fine with a file that is already gone.
func (s *S3) Remove(ctx context.Context, name string) error {
	return s.client.RemoveObject(ctx, s.bucket, name, minio.RemoveObjectOptions{})
}
