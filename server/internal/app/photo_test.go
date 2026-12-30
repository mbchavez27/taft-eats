package app

import (
	"context"
	"errors"
	"fmt"
	"io"
	"maps"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/domain/photo"
)

// fakePhotos is a database and a disk in memory.
type fakePhotos struct {
	rows     []string
	files    map[string]string
	today    int
	todayNow int
	since    time.Time
	before   time.Time
	broken   error
}

func (f *fakePhotos) CountPhotos(_ context.Context, _ string, since time.Time) (int, error) {
	f.since = since
	return f.today, nil
}

func (f *fakePhotos) AddPhoto(_ context.Context, id, accountID string, _, _ time.Time, mayAdd func(int) error) error {
	if err := mayAdd(max(f.today, f.todayNow)); err != nil {
		return err
	}
	if accountID != "ana" {
		return fmt.Errorf("for %q", accountID)
	}
	f.rows = append(f.rows, id)
	return nil
}

func (f *fakePhotos) ForgetPhoto(_ context.Context, before time.Time, remove func(string) error) (bool, error) {
	f.before = before
	if len(f.rows) == 0 {
		return false, nil
	}
	if err := remove(f.rows[0]); err != nil {
		return false, err
	}
	f.rows = f.rows[1:]
	return true, nil
}

func (f *fakePhotos) Save(_ context.Context, name string, content []byte) error {
	if f.broken != nil {
		return f.broken
	}
	f.files[name] = string(content)
	return nil
}

func (f *fakePhotos) Open(_ context.Context, name string) (io.ReadCloser, error) {
	content, ok := f.files[name]
	if !ok {
		return nil, ErrNotFound
	}
	return io.NopCloser(strings.NewReader(content)), nil
}

func (f *fakePhotos) Remove(_ context.Context, name string) error {
	if f.broken != nil {
		return f.broken
	}
	delete(f.files, name)
	return nil
}

type fakeCutter struct{ err error }

func (f fakeCutter) Cut(_ context.Context, file []byte) (map[string][]byte, error) {
	if f.err != nil {
		return nil, f.err
	}
	return map[string][]byte{"large": file, "medium": file, "small": file}, nil
}

type fakeWhoever struct{}

func (fakeWhoever) Whose(_ context.Context, token string) (Account, error) {
	if token != "hers" {
		return Account{}, ErrNotSignedIn
	}
	return Account{ID: "ana"}, nil
}

// Just after midnight in Manila, where it is another day than in UTC.
var photoNight = time.Date(2026, 12, 28, 16, 30, 0, 0, time.UTC)

func photosWith(fake *fakePhotos, cutter fakeCutter) *Photos {
	fake.files = map[string]string{}
	return NewPhotos(fake, fake, cutter, fakeWhoever{}, func() time.Time { return photoNight })
}

func TestAddPhoto(t *testing.T) {
	fake := &fakePhotos{today: photosPerDay - 1}
	photos := photosWith(fake, fakeCutter{})
	id, err := photos.Add(t.Context(), "hers", strings.NewReader("sisig"))
	if err != nil {
		t.Fatal(err)
	}
	if !slices.Equal(fake.rows, []string{id}) || len(fake.files) != 3 {
		t.Errorf("got %v and %v", fake.rows, slices.Collect(maps.Keys(fake.files)))
	}
	if want := time.Date(2026, 12, 29, 0, 0, 0, 0, manila); !fake.since.Equal(want) {
		t.Errorf("counted since %v, want %v", fake.since, want)
	}
	file, err := photos.Open(t.Context(), id, "small")
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = file.Close() }()
	if got, _ := io.ReadAll(file); string(got) != "sisig" {
		t.Errorf("got %q", got)
	}
}

// unread fails the test when anyone looks at the file.
type unread struct{ t *testing.T }

func (u unread) Read([]byte) (int, error) {
	u.t.Error("the file was read")
	return 0, io.EOF
}

func TestAddPhotoRefuses(t *testing.T) {
	enough := DailyLimitError{Most: 200, Of: "photos"}
	mistake := func(problem photo.Problem) error { return photoMistake(problem) }
	heavy := strings.Repeat("a", photo.MaxBytes+1)
	tests := map[string]struct {
		token  string
		fake   fakePhotos
		cutter fakeCutter
		file   io.Reader
		want   error
	}{
		"someone signed out":          {token: "", file: unread{t}, want: ErrNotSignedIn},
		"the 201st of the day":        {token: "hers", fake: fakePhotos{today: 200}, file: unread{t}, want: enough},
		"one that became the 201st":   {token: "hers", fake: fakePhotos{today: 199, todayNow: 200}, file: strings.NewReader("a"), want: enough},
		"a heavy file":                {token: "hers", file: strings.NewReader(heavy), want: mistake(photo.TooHeavy)},
		"a file that isn't a picture": {token: "hers", cutter: fakeCutter{photo.NotAPhoto}, file: strings.NewReader("a"), want: mistake(photo.NotAPhoto)},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			_, err := photosWith(&test.fake, test.cutter).Add(t.Context(), test.token, test.file)
			if fmt.Sprintf("%#v", err) != fmt.Sprintf("%#v", test.want) {
				t.Errorf("got %#v, want %#v", err, test.want)
			}
			if len(test.fake.rows)+len(test.fake.files) > 0 {
				t.Error("something was saved")
			}
		})
	}
}

func TestAddPhotoTakesTheHeaviestOne(t *testing.T) {
	if _, err := photosWith(&fakePhotos{}, fakeCutter{}).Add(t.Context(), "hers", strings.NewReader(strings.Repeat("a", photo.MaxBytes))); err != nil {
		t.Error(err)
	}
}

func TestOnePersonCantSendTooManyAtOnce(t *testing.T) {
	photos := photosWith(&fakePhotos{}, fakeCutter{})
	for range photosAtOnce {
		if !photos.start("ana") {
			t.Fatal("refused too early")
		}
	}
	if _, err := photos.Add(t.Context(), "hers", unread{t}); !errors.Is(err, ErrTooMany) {
		t.Errorf("got %v", err)
	}
	photos.finish("ana")
	if _, err := photos.Add(t.Context(), "hers", strings.NewReader("a")); err != nil {
		t.Errorf("after one is done: %v", err)
	}
}

func TestOpenPhotoOnlyTakesRealAddresses(t *testing.T) {
	photos := photosWith(&fakePhotos{}, fakeCutter{})
	id, err := photos.Add(t.Context(), "hers", strings.NewReader("a"))
	if err != nil {
		t.Fatal(err)
	}
	for _, address := range [][2]string{{id, "original"}, {id, "../small"}, {"..", "small"}, {strings.ToUpper(id), "small"}, {"{" + id + "}", "small"}, {"00000000-0000-0000-0000-000000000000", "small"}} {
		if _, err := photos.Open(t.Context(), address[0], address[1]); !errors.Is(err, ErrNotFound) {
			t.Errorf("%v: got %v", address, err)
		}
	}
}

func TestRemoveForgottenPhotos(t *testing.T) {
	fake := &fakePhotos{}
	photos := photosWith(fake, fakeCutter{})
	for range 3 {
		if _, err := photos.Add(t.Context(), "hers", strings.NewReader("a")); err != nil {
			t.Fatal(err)
		}
	}
	fake.broken = errors.New("the disk is gone")
	if removed, err := photos.RemoveForgotten(t.Context()); removed != 0 || !errors.Is(err, fake.broken) || len(fake.rows) != 3 {
		t.Errorf("without a disk: removed %d, %v, and %d are left", removed, err, len(fake.rows))
	}
	fake.broken = nil
	removed, err := photos.RemoveForgotten(t.Context())
	if err != nil || removed != 3 || len(fake.files) != 0 {
		t.Errorf("removed %d, %v, and %d files are left", removed, err, len(fake.files))
	}
	if want := photoNight.Add(-48 * time.Hour); !fake.before.Equal(want) {
		t.Errorf("removed from before %v, want %v", fake.before, want)
	}
}
