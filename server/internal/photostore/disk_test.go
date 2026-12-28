package photostore

import (
	"errors"
	"io"
	"os"
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/app"
)

// checkFiles is what every storage has to do, so the site can't tell them apart.
func checkFiles(t *testing.T, files app.PhotoFiles) {
	t.Helper()
	ctx := t.Context()
	read := func(name string) string {
		t.Helper()
		file, err := files.Open(ctx, name)
		if err != nil {
			t.Fatal(err)
		}
		defer func() { _ = file.Close() }()
		content, err := io.ReadAll(file)
		if err != nil {
			t.Fatal(err)
		}
		return string(content)
	}
	must := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}

	must(files.Save(ctx, "one/small.jpg", []byte("small")))
	must(files.Save(ctx, "one/large.jpg", []byte("large")))
	must(files.Save(ctx, "one/large.jpg", []byte("larger")))
	if small, large := read("one/small.jpg"), read("one/large.jpg"); small != "small" || large != "larger" {
		t.Errorf("got %q and %q", small, large)
	}
	must(files.Remove(ctx, "one/small.jpg"))
	must(files.Remove(ctx, "one/small.jpg"))
	must(files.Remove(ctx, "never/small.jpg"))
	for _, name := range []string{"one/small.jpg", "never/small.jpg"} {
		if _, err := files.Open(ctx, name); !errors.Is(err, app.ErrNotFound) {
			t.Errorf("%s: got %v", name, err)
		}
	}
	if got := read("one/large.jpg"); got != "larger" {
		t.Errorf("the other one became %q", got)
	}
}

func openDisk(t *testing.T) (*Disk, string) {
	t.Helper()
	folder := t.TempDir() + "/photos"
	disk, err := OpenDisk(folder)
	if err != nil {
		t.Fatal(err)
	}
	return disk, folder
}

func TestDisk(t *testing.T) {
	disk, _ := openDisk(t)
	checkFiles(t, disk)
}

func TestDiskLeavesNothingBehind(t *testing.T) {
	disk, folder := openDisk(t)
	for range 2 {
		if err := disk.Save(t.Context(), "one/small.jpg", []byte("small")); err != nil {
			t.Fatal(err)
		}
	}
	if files, err := os.ReadDir(folder + "/one"); err != nil || len(files) != 1 {
		t.Errorf("got %v, %v", files, err)
	}
	if err := disk.Remove(t.Context(), "one/small.jpg"); err != nil {
		t.Fatal(err)
	}
	if left, err := os.ReadDir(folder); err != nil || len(left) != 0 {
		t.Errorf("left %v, %v", left, err)
	}
}

func TestDiskStaysInItsFolder(t *testing.T) {
	disk, folder := openDisk(t)
	if err := os.WriteFile(folder+"/../secret", []byte("secret"), 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := disk.Open(t.Context(), "../secret"); err == nil {
		t.Error("opened a file outside")
	}
	if err := disk.Save(t.Context(), "../new", nil); err == nil {
		t.Error("saved a file outside")
	}
}
