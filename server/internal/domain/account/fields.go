package account

import (
	"fmt"
	"regexp"
	"strings"
	"unicode"

	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
)

// The same limits as in the client.
const (
	maxNameLength  = 50
	maxBioLength   = 150
	maxEmailLength = 254
)

// Mistakes is what to fix, in words, by box.
type Mistakes = typed.Mistakes

// Only catches slips while typing. Whether an address works shows once an email arrives there.
var fullEmail = regexp.MustCompile(`^[^\s@]+@[^\s@]+\.[^\s@]+$`)

// ReadSignUp tidies the name and email of a new account, and finds what is wrong.
func ReadSignUp(name, email, password string) (tidyName, tidyEmail string, mistakes Mistakes) {
	tidyName, tidyEmail, mistakes = typed.Line(name), strings.TrimSpace(email), Mistakes{}
	mistakes.Add("name", nameMistake(tidyName))
	mistakes.Add("email", emailMistake(tidyEmail))
	mistakes.Add("password", newPasswordMistake(password, tidyName, tidyEmail))
	return tidyName, tidyEmail, mistakes
}

// ReadSignIn takes any password, because an old one may follow other rules.
func ReadSignIn(email, password string) (tidyEmail string, mistakes Mistakes) {
	tidyEmail, mistakes = strings.TrimSpace(email), Mistakes{}
	mistakes.Add("email", emailMistake(tidyEmail))
	if password == "" {
		mistakes.Add("password", "Enter your password.")
	}
	return tidyEmail, mistakes
}

// ReadNewPassword finds what is wrong when someone changes their password. The name and email are their own.
func ReadNewPassword(current, next, name, email string) Mistakes {
	mistakes := Mistakes{}
	if current == "" {
		mistakes.Add("current", "Enter your current password.")
	}
	mistakes.Add("next", newPasswordMistake(next, name, email))
	if current != "" && current == next {
		mistakes["next"] = "Use another password than before."
	}
	return mistakes
}

// ReadProfile tidies what people can change about themselves. The bio can be empty.
func ReadProfile(name, bio string) (tidyName, tidyBio string, mistakes Mistakes) {
	tidyName, tidyBio, mistakes = typed.Line(name), typed.Line(bio), Mistakes{}
	mistakes.Add("name", nameMistake(tidyName))
	if typed.Length(tidyBio) > maxBioLength {
		mistakes.Add("bio", fmt.Sprintf("Use %d characters at most.", maxBioLength))
	}
	return tidyName, tidyBio, mistakes
}

func nameMistake(name string) string {
	if name == "" {
		return "Enter your name."
	}
	if typed.Length(name) > maxNameLength {
		return fmt.Sprintf("Use %d characters at most.", maxNameLength)
	}
	return ""
}

func emailMistake(email string) string {
	if email == "" {
		return "Enter your email."
	}
	if !fullEmail.MatchString(email) || len(email) > maxEmailLength || strings.ContainsFunc(email, unicode.IsControl) {
		return "Enter a full email, such as ana@gmail.com."
	}
	return ""
}
