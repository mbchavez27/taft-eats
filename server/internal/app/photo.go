package app

import (
	"context"
	"errors"
	"fmt"
	"io"
	"sync"
	"time"

	"github.com/google/uuid"

	"github.com/mbchavez27/taft-eats/server/internal/domain/photo"
)

const (
	// Enough for 15 places with all their photos.
	photosPerDay = 200
	// How many one person can send at the same moment. Each waits in memory.
	photosAtOnce = 10
	// People may take a while to finish a place. After this, a photo without one is thrown away.
	photoPatience = 48 * time.Hour
)

// PhotoStore is what photos need from the database.
type PhotoStore interface {
	CountPhotos(ctx context.Context, accountID string, since time.Time) (int, error)
	// AddPhoto writes down that a photo exists when mayAdd agrees, with how many the person already added since then.
	AddPhoto(ctx context.Context, id, accountID string, now, since time.Time, mayAdd func(addedToday int) error) error
	// ForgetPhoto takes the oldest photo from before then that isn't part of a place, and only forgets it once remove
	// worked. It says false when there is none.
	ForgetPhoto(ctx context.Context, before time.Time, remove func(id string) error) (bool, error)
}

// PhotoFiles keeps the files, on a disk or somewhere else.
type PhotoFiles interface {
	Save(ctx context.Context, name string, content []byte) error
	// Open gives ErrNotFound without such a file.
	Open(ctx context.Context, name string) (io.ReadCloser, error)
	// Remove is fine with a file that is already gone.
	Remove(ctx context.Context, name string) error
}

// PhotoCutter makes every size of a photo, by name. It gives a photo.Problem for a file that can't be used.
type PhotoCutter interface {
	Cut(ctx context.Context, file []byte) (map[string][]byte, error)
}

// Photos lets people who are signed in add photos, and everyone see them.
type Photos struct {
	store  PhotoStore
	files  PhotoFiles
	cutter PhotoCutter
	people whoever
	now    func() time.Time

	lock sync.Mutex
	// How many each person is sending right now.
	sending map[string]int
}

// NewPhotos makes one for the whole server to share.
func NewPhotos(store PhotoStore, files PhotoFiles, cutter PhotoCutter, people whoever, now func() time.Time) *Photos {
	return &Photos{store: store, files: files, cutter: cutter, people: people, now: now, sending: map[string]int{}}
}

// Add saves every size of a photo and gives its id. It only reads the file of someone who may add one.
func (p *Photos) Add(ctx context.Context, token string, file io.Reader) (string, error) {
	person, err := p.people.Whose(ctx, token)
	if err != nil {
		return "", err
	}
	if !p.start(person.ID) {
		return "", ErrTooMany
	}
	defer p.finish(person.ID)

	now := p.now()
	addedToday, err := p.store.CountPhotos(ctx, person.ID, startOfDay(now))
	if err != nil {
		return "", err
	}
	if err := mayAddPhoto(addedToday); err != nil {
		return "", err
	}
	content, err := io.ReadAll(io.LimitReader(file, photo.MaxBytes+1))
	if err != nil {
		return "", fmt.Errorf("read a photo: %w", err)
	}
	if len(content) > photo.MaxBytes {
		return "", photoMistake(photo.TooHeavy)
	}
	sizes, err := p.cutter.Cut(ctx, content)
	var problem photo.Problem
	if errors.As(err, &problem) {
		return "", photoMistake(problem)
	}
	if err != nil {
		return "", err
	}

	id := uuid.NewString()
	// Written down before there are files, so none is ever left behind without anyone knowing.
	if err := p.store.AddPhoto(ctx, id, person.ID, now, startOfDay(now), mayAddPhoto); err != nil {
		return "", err
	}
	for size, content := range sizes {
		if err := p.files.Save(ctx, photoFile(id, size), content); err != nil {
			return "", fmt.Errorf("save the %s size: %w", size, err)
		}
	}
	return id, nil
}

// Open gives one size of a photo, as a JPEG. Close it when done.
func (p *Photos) Open(ctx context.Context, id, size string) (io.ReadCloser, error) {
	known, err := uuid.Parse(id)
	// One photo has one address, so browsers keep it once.
	if err != nil || known.String() != id || !photo.IsSize(size) {
		return nil, ErrNotFound
	}
	return p.files.Open(ctx, photoFile(id, size))
}

// RemoveForgotten throws away old photos that never became part of a place, and says how many.
func (p *Photos) RemoveForgotten(ctx context.Context) (int, error) {
	before := p.now().Add(-photoPatience)
	for removed := 0; ; removed++ {
		wasThere, err := p.store.ForgetPhoto(ctx, before, func(id string) error {
			for _, size := range photo.Sizes() {
				if err := p.files.Remove(ctx, photoFile(id, size.Name)); err != nil {
					return fmt.Errorf("remove the %s size: %w", size.Name, err)
				}
			}
			return nil
		})
		if err != nil || !wasThere {
			return removed, err
		}
	}
}

func (p *Photos) start(personID string) bool {
	p.lock.Lock()
	defer p.lock.Unlock()
	if p.sending[personID] >= photosAtOnce {
		return false
	}
	p.sending[personID]++
	return true
}

func (p *Photos) finish(personID string) {
	p.lock.Lock()
	defer p.lock.Unlock()
	p.sending[personID]--
	if p.sending[personID] == 0 {
		delete(p.sending, personID)
	}
}

func mayAddPhoto(addedToday int) error {
	if addedToday >= photosPerDay {
		return DailyLimitError{Most: photosPerDay, Of: "photos"}
	}
	return nil
}

func photoMistake(problem photo.Problem) error {
	return MistakesError{map[string]string{"photo": string(problem)}}
}

func photoFile(id, size string) string { return id + "/" + size + ".jpg" }
