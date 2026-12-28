// Package photostore keeps the files of photos, on a disk or in storage that speaks S3.
package photostore

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path"

	"github.com/mbchavez27/taft-eats/server/internal/app"
)

// Disk keeps everything in one folder, and can't reach outside of it.
type Disk struct{ root *os.Root }

// OpenDisk makes the folder when it isn't there.
func OpenDisk(folder string) (*Disk, error) {
	if err := os.MkdirAll(folder, 0o700); err != nil {
		return nil, fmt.Errorf("make the folder for photos: %w", err)
	}
	root, err := os.OpenRoot(folder)
	if err != nil {
		return nil, fmt.Errorf("open the folder for photos: %w", err)
	}
	return &Disk{root: root}, nil
}

// Save writes beside the real name first, so nobody ever gets half a photo.
func (d *Disk) Save(_ context.Context, name string, content []byte) error {
	if err := d.root.MkdirAll(path.Dir(name), 0o700); err != nil {
		return err
	}
	unfinished := name + "." + rand.Text()
	if err := d.root.WriteFile(unfinished, content, 0o600); err != nil {
		return errors.Join(err, d.Remove(context.Background(), unfinished))
	}
	return d.root.Rename(unfinished, name)
}

// Open gives app.ErrNotFound without such a file.
func (d *Disk) Open(_ context.Context, name string) (io.ReadCloser, error) {
	file, err := d.root.Open(name)
	if errors.Is(err, fs.ErrNotExist) {
		return nil, app.ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return file, nil
}

// Remove is fine with a file that is already gone. The last one takes its folder with it.
func (d *Disk) Remove(_ context.Context, name string) error {
	if err := d.root.Remove(name); err != nil && !errors.Is(err, fs.ErrNotExist) {
		return err
	}
	// Fails while other files are in it, which is right.
	_ = d.root.Remove(path.Dir(name))
	return nil
}
