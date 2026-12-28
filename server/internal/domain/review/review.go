// Package review has the rules for what people say about a place.
package review

import (
	"fmt"

	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
)

// The same as in the client.
const maxLength = 500

// Read tidies the words of a review, and finds what is wrong. Without a choice, the stars are 0.
func Read(stars int, text string) (tidyText string, mistakes typed.Mistakes) {
	tidyText, mistakes = typed.Paragraphs(text), typed.Mistakes{}
	if stars < 1 || stars > 5 {
		mistakes.Add("stars", "Choose how many stars to give.")
	}
	mistakes.Add("text", textMistake(tidyText))
	return tidyText, mistakes
}

func textMistake(text string) string {
	if text == "" {
		return "Write a few words about this place."
	}
	switch extra := typed.Length(text) - maxLength; {
	case extra <= 0:
		return ""
	case extra == 1:
		return "Make it 1 character shorter."
	default:
		return fmt.Sprintf("Make it %d characters shorter.", extra)
	}
}
