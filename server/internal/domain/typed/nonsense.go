package typed

import (
	"regexp"
	"slices"
	"strings"
	"unicode"
	"unicode/utf8"
)

const nonsense = "This doesn't look real. Check it and try again."

// What people type to get past a box they don't want to fill in.
var placeholders = []string{
	"asd", "none", "n/a", "na", "nothing", "test", "testing", "sample", "idk", "wala", "ewan", "secret", "xxx", "abc", "lorem ipsum", "blah", "null", "undefined",
}

// Both ways, because people slide back too.
var keyboardRows = []string{"qwertyuiop", "poiuytrewq", "asdfghjkl", "lkjhgfdsa", "zxcvbnm", "mnbvcxz"}

var (
	link        = regexp.MustCompile(`(?i)https?:|www\.|\w\.(com|net|org|ph|io|co|xyz)\b`)
	code        = regexp.MustCompile(`[<>{}\\]`)
	keyboardRun = regexp.MustCompile(`asdf|qwer|zxcv|hjkl`)
	noVowel     = regexp.MustCompile(`^[b-df-hj-np-tv-xz]{5,}$`)
)

// Nonsense says why an answer can't be a real one, or nothing when it could be. It only catches what is surely wrong,
// because names like "7-Eleven", "BBQ" and "2F" are fine.
func Nonsense(text string) string {
	if link.MatchString(text) {
		return "Leave out links."
	}
	if code.MatchString(text) {
		return "Use only letters, numbers and simple signs."
	}
	lower := strings.ToLower(text)
	words := strings.FieldsFunc(lower, func(r rune) bool { return !unicode.IsLetter(r) })
	isTooShort := utf8.RuneCountInString(text) < 2
	if len(words) == 0 || isTooShort || repeatsOneSign(lower) || slices.Contains(placeholders, lower) || slices.ContainsFunc(words, isMash) {
		return nonsense
	}
	return ""
}

// repeatsOneSign finds the same sign four times in a row.
func repeatsOneSign(text string) bool {
	var last rune
	times := 0
	for _, sign := range text {
		if sign != last {
			last, times = sign, 0
		}
		times++
		if times == 4 {
			return true
		}
	}
	return false
}

// isMash finds a word nobody says: "asdfgh", "hahaha" or "bcdfg".
func isMash(word string) bool {
	isInRow := len(word) >= 4 && slices.ContainsFunc(keyboardRows, func(row string) bool { return strings.Contains(row, word) })
	return isInRow || keyboardRun.MatchString(word) || repeatsItself(word) || noVowel.MatchString(word)
}

// repeatsItself is for two or three letters, three times or more, and nothing else.
func repeatsItself(word string) bool {
	letters := []rune(word)
	for size := 2; size <= 3; size++ {
		times := len(letters) / size
		if times >= 3 && word == strings.Repeat(string(letters[:size]), times) {
			return true
		}
	}
	return false
}
