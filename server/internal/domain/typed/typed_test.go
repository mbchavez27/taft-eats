package typed

import (
	"strings"
	"testing"
)

func TestNonsense(t *testing.T) {
	tests := map[string][]string{
		nonsense: {
			"asdf", "asdfghjkl", "Qwerty", "lkjh", "asdasdasd", "hahaha", "aaaaaa", "AaAa", "bcdfgh", "x", "", "123", "...", "🍜", "test", "N/A", "Wala", "none", "Kuya asdfg",
		},
		"Leave out links.": {"https://example.com", "www.food.ph", "Visit cheapfood.com now"},
		"Use only letters, numbers and simple signs.": {"<script>alert(1)</script>", `C:\food`},
		"": {
			"7-Eleven", "BBQ", "2F", "24 Chicken", "Kuya's Grill", "Jollibee", "Mang Inasal", "Hmm", "Niño's", "李記", "Couscous", "No. 1 Pares", "Tapa King", "Power Bowl", "Dr. Wings", "3/F, near the CR",
		},
	}
	for want, texts := range tests {
		for _, text := range texts {
			if got := Nonsense(text); got != want {
				t.Errorf("%q: got %q, want %q", text, got, want)
			}
		}
	}
}

func TestTidying(t *testing.T) {
	if got := Line("  Banana \n\t cue\x00 "); got != "Banana cue" {
		t.Errorf("got %q", got)
	}
	// Browsers send forms with "\r\n".
	if got := Paragraphs("\r\n  Good   rice. \r\n\r\n\r\n\r\n Long\x00 line. \n"); got != "Good rice.\n\nLong line." {
		t.Errorf("got %q", got)
	}
}

func TestTooLong(t *testing.T) {
	// An emoji counts as two, like in the browser.
	if got := TooLong(strings.Repeat("🍜", 5), 10); got != "" {
		t.Errorf("got %q", got)
	}
	if got := TooLong(strings.Repeat("🍜", 5)+"a", 10); got != "Use 10 characters at most." {
		t.Errorf("got %q", got)
	}
}
