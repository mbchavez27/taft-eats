package account

import (
	"fmt"
	"regexp"
	"strings"
	"unicode"
	"unicode/utf16"
)

// The same limits as in the client.
const (
	maxNameLength  = 50
	maxBioLength   = 150
	maxEmailLength = 254
)

// Mistakes is what to fix, in words, by box. Empty when everything is right.
type Mistakes map[string]string

// Only catches slips while typing. Whether an address works shows once an email arrives there.
var fullEmail = regexp.MustCompile(`^[^\s@]+@[^\s@]+\.[^\s@]+$`)

// ReadSignUp tidies the name and email of a new account, and finds what is wrong.
func ReadSignUp(name, email, password string) (tidyName, tidyEmail string, mistakes Mistakes) {
	tidyName, tidyEmail, mistakes = tidyLine(name), strings.TrimSpace(email), Mistakes{}
	mistakes.add("name", nameMistake(tidyName))
	mistakes.add("email", emailMistake(tidyEmail))
	mistakes.add("password", newPasswordMistake(password, tidyName, tidyEmail))
	return tidyName, tidyEmail, mistakes
}

// ReadSignIn takes any password, because an old one may follow other rules.
func ReadSignIn(email, password string) (tidyEmail string, mistakes Mistakes) {
	tidyEmail, mistakes = strings.TrimSpace(email), Mistakes{}
	mistakes.add("email", emailMistake(tidyEmail))
	if password == "" {
		mistakes.add("password", "Enter your password.")
	}
	return tidyEmail, mistakes
}

// ReadNewPassword finds what is wrong when someone changes their password. The name and email are their own.
func ReadNewPassword(current, next, name, email string) Mistakes {
	mistakes := Mistakes{}
	if current == "" {
		mistakes.add("current", "Enter your current password.")
	}
	mistakes.add("next", newPasswordMistake(next, name, email))
	if current != "" && current == next {
		mistakes["next"] = "Use another password than before."
	}
	return mistakes
}

// ReadProfile tidies what people can change about themselves. The bio can be empty.
func ReadProfile(name, bio string) (tidyName, tidyBio string, mistakes Mistakes) {
	tidyName, tidyBio, mistakes = tidyLine(name), tidyLine(bio), Mistakes{}
	mistakes.add("name", nameMistake(tidyName))
	if lengthOf(tidyBio) > maxBioLength {
		mistakes.add("bio", fmt.Sprintf("Use %d characters at most.", maxBioLength))
	}
	return tidyName, tidyBio, mistakes
}

func (m Mistakes) add(box, mistake string) {
	if mistake != "" {
		m[box] = mistake
	}
}

func nameMistake(name string) string {
	if name == "" {
		return "Enter your name."
	}
	if lengthOf(name) > maxNameLength {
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

// tidyLine gives one line, without extra spaces or signs nobody can see.
func tidyLine(text string) string {
	words := strings.FieldsFunc(text, func(r rune) bool { return unicode.IsSpace(r) || unicode.IsControl(r) })
	return strings.Join(words, " ")
}

// lengthOf counts like the browser does, where most emoji count as two. Otherwise the two would disagree about a limit.
func lengthOf(text string) int { return len(utf16.Encode([]rune(text))) }
