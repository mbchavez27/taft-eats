package review

import (
	"maps"
	"strings"
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
)

func TestRead(t *testing.T) {
	const noWords, noStars = "Write a few words about this place.", "Choose how many stars to give."
	tests := map[string]struct {
		stars    int
		text     string
		mistakes typed.Mistakes
	}{
		"fine":                {4, "Good rice.", typed.Mistakes{}},
		"the longest":         {1, strings.Repeat("a", 500), typed.Mistakes{}},
		"spaces don't count":  {5, "a" + strings.Repeat(" ", 600) + "b", typed.Mistakes{}},
		"no words":            {4, " \n ", typed.Mistakes{"text": noWords}},
		"no stars":            {0, "Good.", typed.Mistakes{"stars": noStars}},
		"too many stars":      {6, "Good.", typed.Mistakes{"stars": noStars}},
		"nothing at all":      {0, "", typed.Mistakes{"stars": noStars, "text": noWords}},
		"one sign too long":   {4, strings.Repeat("a", 501), typed.Mistakes{"text": "Make it 1 character shorter."}},
		"many signs too long": {4, strings.Repeat("a", 512), typed.Mistakes{"text": "Make it 12 characters shorter."}},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			if _, got := Read(test.stars, test.text); !maps.Equal(got, test.mistakes) {
				t.Errorf("got %v, want %v", got, test.mistakes)
			}
		})
	}
	if text, _ := Read(4, "  Good   rice. \r\n\r\n\r\n Long line. "); text != "Good rice.\n\nLong line." {
		t.Errorf("got %q", text)
	}
}
