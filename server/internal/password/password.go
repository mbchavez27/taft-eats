// Package password turns passwords into something safe to save.
package password

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/base64"
	"fmt"
	"runtime"
	"strings"

	"golang.org/x/crypto/argon2"
)

// What OWASP recommends for argon2id: slow for someone guessing millions, and quick enough for signing in once.
const (
	memoryKiB  = 19 * 1024
	passes     = 2
	threads    = 1
	keyLength  = 32
	saltLength = 16
)

var encoding = base64.RawStdEncoding

// Hasher makes and checks hashes, only a few at a time, because each one needs 19 MB.
type Hasher struct{ slots chan struct{} }

// NewHasher makes one for the whole server to share.
func NewHasher() *Hasher { return &Hasher{slots: make(chan struct{}, runtime.NumCPU())} }

// Hash gives another result every time, also for the same password. Its settings are in it, so they can change later.
func (h *Hasher) Hash(password string) string {
	salt := make([]byte, saltLength)
	// Never fails: Go stops the program when there is no randomness.
	_, _ = rand.Read(salt)
	key := h.key(password, salt, passes, memoryKiB, threads, keyLength)
	return fmt.Sprintf("$argon2id$v=%d$m=%d,t=%d,p=%d$%s$%s", argon2.Version, memoryKiB, passes, threads, encoding.EncodeToString(salt), encoding.EncodeToString(key))
}

// Matches says whether the password made this hash. Something that isn't a hash matches nothing.
func (h *Hasher) Matches(hash, password string) bool {
	parts := strings.Split(hash, "$")
	if len(parts) != 6 || parts[1] != "argon2id" {
		return false
	}
	var memory, times uint32
	var lanes uint8
	if _, err := fmt.Sscanf(parts[3], "m=%d,t=%d,p=%d", &memory, &times, &lanes); err != nil || times == 0 || lanes == 0 {
		return false
	}
	salt, saltErr := encoding.DecodeString(parts[4])
	want, keyErr := encoding.DecodeString(parts[5])
	if saltErr != nil || keyErr != nil || len(want) == 0 {
		return false
	}
	got := h.key(password, salt, times, memory, lanes, uint32(len(want)))
	return subtle.ConstantTimeCompare(got, want) == 1
}

func (h *Hasher) key(password string, salt []byte, times, memory uint32, lanes uint8, length uint32) []byte {
	h.slots <- struct{}{}
	defer func() { <-h.slots }()
	return argon2.IDKey([]byte(password), salt, times, memory, lanes, length)
}
