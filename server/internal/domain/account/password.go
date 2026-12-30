package account

import (
	_ "embed"
	"fmt"
	"strings"
	"sync"
	"unicode"

	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
)

const (
	// The same as in the client.
	minPasswordLength = 10
	// Fewer than this is like "aaaaaaaaaa" or "1212121212".
	minDifferentCharacters = 5
	// Nobody makes a common password safe with a year or a "!" behind it.
	maxAddedCharacters = 4
	// What has to be left without their own name and email.
	minOwnCharacters = 6
	// A shorter word is in too many others by chance.
	minPersonalWord = 3
)

//go:embed common_passwords.txt
var commonPasswordList string

// The first thing someone would try, in small letters.
var commonPasswords = sync.OnceValue(func() map[string]bool {
	passwords := map[string]bool{}
	for password := range strings.Lines(commonPasswordList) {
		passwords[strings.TrimSpace(password)] = true
	}
	return passwords
})

func newPasswordMistake(password, name, email string) string {
	if typed.Length(password) < minPasswordLength {
		return fmt.Sprintf("Use at least %d characters.", minPasswordLength)
	}
	if isCommon(password) || isRepetitive(password) || isAbout(password, name, email) {
		return "This is easy to guess. Try a few words that don't belong together."
	}
	return ""
}

func isCommon(password string) bool {
	small := strings.ToLower(password)
	if commonPasswords()[small] {
		return true
	}
	word := strings.TrimRightFunc(small, func(r rune) bool { return !unicode.IsLetter(r) })
	return len(small)-len(word) <= maxAddedCharacters && commonPasswords()[word]
}

func isRepetitive(password string) bool {
	different := map[rune]bool{}
	for _, r := range password {
		different[r] = true
	}
	return len(different) < minDifferentCharacters
}

// isAbout says whether it is little more than their own name or email, or the name of this site.
func isAbout(password, name, email string) bool {
	beforeAt, _, _ := strings.Cut(email, "@")
	personal := append(strings.Fields(name), strings.FieldsFunc(beforeAt, isNoLetterOrDigit)...)
	personal = append([]string{name, beforeAt}, append(personal, "taft", "eats")...)

	left := plain(password)
	hasPersonal := false
	for _, word := range personal {
		word = plain(word)
		if len(word) >= minPersonalWord && strings.Contains(left, word) {
			left = strings.ReplaceAll(left, word, "")
			hasPersonal = true
		}
	}
	return hasPersonal && typed.Length(left) < minOwnCharacters
}

// plain leaves only small letters and digits, so "Ana.Cruz" is the same as "anacruz".
func plain(text string) string {
	return strings.ToLower(strings.Join(strings.FieldsFunc(text, isNoLetterOrDigit), ""))
}

func isNoLetterOrDigit(r rune) bool { return !unicode.IsLetter(r) && !unicode.IsDigit(r) }
