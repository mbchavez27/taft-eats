package password

import (
	"strings"
	"testing"
)

func TestHasher(t *testing.T) {
	hasher := NewHasher()
	hash := hasher.Hash("sisig-rice-forever")

	if strings.Contains(hash, "sisig") {
		t.Error("the hash shows the password")
	}
	if hash == hasher.Hash("sisig-rice-forever") {
		t.Error("the same password must not give the same hash twice")
	}
	if !hasher.Matches(hash, "sisig-rice-forever") {
		t.Error("the right password doesn't match")
	}
	for _, wrong := range []string{"", "sisig-rice-foreve", "Sisig-rice-forever"} {
		if hasher.Matches(hash, wrong) {
			t.Errorf("%q matches", wrong)
		}
	}
	for _, broken := range []string{"", "sisig-rice-forever", "$argon2id$v=19$m=1,t=0,p=0$YQ$YQ", "$argon2id$v=19$m=19456,t=2,p=1$YQ$"} {
		if hasher.Matches(broken, "sisig-rice-forever") {
			t.Errorf("%q isn't a hash", broken)
		}
	}
}
