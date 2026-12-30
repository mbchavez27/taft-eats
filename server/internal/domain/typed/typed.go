// Package typed tidies and checks what people type. The client checks the same first, but only the server can insist.
package typed

import (
	"fmt"
	"strings"
	"unicode"
	"unicode/utf16"
)

// Mistakes is what to fix, in words, by box. Empty when everything is right.
type Mistakes map[string]string

// Add leaves out what is right.
func (m Mistakes) Add(box, mistake string) {
	if mistake != "" {
		m[box] = mistake
	}
}

// Line gives one line, without extra spaces or signs nobody can see.
func Line(text string) string {
	return strings.Join(strings.FieldsFunc(text, isBlank), " ")
}

// Paragraphs keeps line breaks, with one empty line between them at most.
func Paragraphs(text string) string {
	var lines []string
	for line := range strings.SplitSeq(text, "\n") {
		line = Line(line)
		isExtra := line == "" && (len(lines) == 0 || lines[len(lines)-1] == "")
		if !isExtra {
			lines = append(lines, line)
		}
	}
	return strings.TrimSpace(strings.Join(lines, "\n"))
}

func isBlank(r rune) bool { return unicode.IsSpace(r) || unicode.IsControl(r) }

// Length counts like the browser does, where most emoji count as two. Otherwise the two would disagree about a limit.
func Length(text string) int { return len(utf16.Encode([]rune(text))) }

// TooLong says so, or nothing when it fits.
func TooLong(text string, most int) string {
	if Length(text) <= most {
		return ""
	}
	return fmt.Sprintf("Use %d characters at most.", most)
}

// SameName ignores capitals.
func SameName(a, b string) bool { return strings.EqualFold(a, b) }
