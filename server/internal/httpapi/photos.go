package httpapi

import (
	"context"
	"io"
	"net/http"
	"time"

	"github.com/mbchavez27/taft-eats/server/internal/domain/photo"
)

// A phone with a bad connection needs a while to send 10 MB.
const uploadTime = 4 * time.Minute

// Photos is what the handlers need for photos.
type Photos interface {
	Add(ctx context.Context, token string, file io.Reader) (id string, err error)
	Open(ctx context.Context, id, size string) (io.ReadCloser, error)
}

type addedPhotoBody struct {
	ID string `json:"id"`
}

// addPhoto takes the file as it is, without a form around it.
func (a api) addPhoto(w http.ResponseWriter, r *http.Request) {
	connection := http.NewResponseController(w)
	deadline := time.Now().Add(uploadTime)
	// Without longer ones, the usual ones stay, which is fine for most photos.
	_ = connection.SetReadDeadline(deadline)
	_ = connection.SetWriteDeadline(deadline.Add(time.Minute))

	id, err := a.photos.Add(r.Context(), tokenOf(r), r.Body)
	// Whoever sends only listens after everything is sent, also when the answer is no.
	_, _ = io.Copy(io.Discard, io.LimitReader(r.Body, photo.MaxBytes))
	if err != nil {
		a.fail(w, r, err)
		return
	}
	a.send(w, r, http.StatusCreated, addedPhotoBody{ID: id})
}

func (a api) photo(w http.ResponseWriter, r *http.Request) {
	file, err := a.photos.Open(r.Context(), r.PathValue("id"), r.PathValue("size"))
	if err != nil {
		a.fail(w, r, err)
		return
	}
	defer func() { _ = file.Close() }()
	w.Header().Set("Content-Type", "image/jpeg")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	// A photo never changes, so browsers only get it once.
	w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	if _, err := io.Copy(w, file); err != nil {
		a.log.WarnContext(r.Context(), "photo not sent", "path", r.URL.Path, "error", err)
	}
}
