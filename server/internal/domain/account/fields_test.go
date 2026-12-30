package account

import (
	"maps"
	"strings"
	"testing"
)

// The same cases as credentials.domain.test.ts and profile.domain.test.ts in the client.

func TestReadSignUp(t *testing.T) {
	const wrongEmail = "Enter a full email, such as ana@gmail.com."
	tests := map[string]struct {
		name, email, password string
		want                  Mistakes
	}{
		"everything right":           {"Ana Cruz", "ana@example.com", "sisig-rice", Mistakes{}},
		"every mistake at once":      {" ", "", "", Mistakes{"name": "Enter your name.", "email": "Enter your email.", "password": "Use at least 10 characters."}},
		"only a name":                {"Ana", "ana", "sisig-rice", Mistakes{"email": wrongEmail}},
		"nothing after the @":        {"Ana", "ana@", "sisig-rice", Mistakes{"email": wrongEmail}},
		"nothing before the @":       {"Ana", "@example.com", "sisig-rice", Mistakes{"email": wrongEmail}},
		"no dot":                     {"Ana", "ana@example", "sisig-rice", Mistakes{"email": wrongEmail}},
		"a space":                    {"Ana", "ana cruz@example.com", "sisig-rice", Mistakes{"email": wrongEmail}},
		"two @":                      {"Ana", "ana@@example.com", "sisig-rice", Mistakes{"email": wrongEmail}},
		"a sign nobody sees":         {"Ana", "ana\x00@example.com", "sisig-rice", Mistakes{"email": wrongEmail}},
		"an endless email":           {"Ana", strings.Repeat("a", 250) + "@b.co", "sisig-rice", Mistakes{"email": wrongEmail}},
		"password one too short":     {"Ana", "ana@example.com", "sisigrice", Mistakes{"password": "Use at least 10 characters."}},
		"spaces count in a password": {"Ana", "ana@example.com", "m a n g o ", Mistakes{}},
		"emoji count as two":         {"Ana", "ana@example.com", "🍜🍚🍗🍳🥟", Mistakes{}},
		"longest name":               {strings.Repeat("a", 50), "ana@example.com", "sisig-rice", Mistakes{}},
		"name one too long":          {strings.Repeat("a", 51), "ana@example.com", "sisig-rice", Mistakes{"name": "Use 50 characters at most."}},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			if _, _, got := ReadSignUp(test.name, test.email, test.password); !maps.Equal(got, test.want) {
				t.Errorf("got %v, want %v", got, test.want)
			}
		})
	}
}

func TestReadSignUpTidies(t *testing.T) {
	name, email, _ := ReadSignUp("  Ana \x00  Cruz ", " ana@example.com ", "sisig-rice")
	if name != "Ana Cruz" || email != "ana@example.com" {
		t.Errorf("got %q and %q", name, email)
	}
}

func TestReadSignIn(t *testing.T) {
	if email, mistakes := ReadSignIn(" ana@example.com ", "short"); email != "ana@example.com" || len(mistakes) > 0 {
		t.Errorf("got %q and %v", email, mistakes)
	}
	_, got := ReadSignIn("", "")
	if want := (Mistakes{"email": "Enter your email.", "password": "Enter your password."}); !maps.Equal(got, want) {
		t.Errorf("got %v, want %v", got, want)
	}
}

func TestReadProfile(t *testing.T) {
	name, bio, mistakes := ReadProfile("  Ana   Cruz ", " Always looking\nfor sisig ")
	if name != "Ana Cruz" || bio != "Always looking for sisig" || len(mistakes) > 0 {
		t.Errorf("got %q, %q and %v", name, bio, mistakes)
	}
	if _, _, longest := ReadProfile("Ana", strings.Repeat("a", 150)); len(longest) > 0 {
		t.Errorf("got %v", longest)
	}
	_, _, got := ReadProfile(" ", strings.Repeat("a", 151))
	if want := (Mistakes{"name": "Enter your name.", "bio": "Use 150 characters at most."}); !maps.Equal(got, want) {
		t.Errorf("got %v, want %v", got, want)
	}
}
