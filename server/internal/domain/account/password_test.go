package account

import (
	"maps"
	"testing"
)

func TestNewPassword(t *testing.T) {
	const short, easy = "Use at least 10 characters.", "This is easy to guess. Try a few words that don't belong together."
	tests := map[string]string{
		"":                   short,
		"12345678":           short,
		"sisigrice":          short,
		"1234567890":         easy,
		"qwertyuiop":         easy,
		"QWERTYUIOP":         easy,
		"password123":        easy,
		"Password2026":       easy,
		"basketball!!":       easy,
		"aaaaaaaaaaaaaa":     easy,
		"121212121212":       easy,
		"anacruz2026":        easy,
		"Ana.Cruz-123":       easy,
		"cruz_ana99":         easy,
		"taftbites27":        easy,
		"tafteats2026":       easy,
		"sisig-rice-forever": "",
		"mango lamp river":   "",
		"xK4#mQ9!vT":         "",
		// Their name is in it, with enough of something else.
		"ana likes purple umbrellas": "",
		"kanin't ulam palagi":        "",
	}
	for password, want := range tests {
		t.Run(password, func(t *testing.T) {
			if got := newPasswordMistake(password, "Ana Cruz", "taftbites27@example.com"); got != want {
				t.Errorf("got %q, want %q", got, want)
			}
		})
	}
}

func TestReadNewPassword(t *testing.T) {
	tests := map[string]struct {
		current, next string
		want          Mistakes
	}{
		"right":         {"old", "mangoes and rice", Mistakes{}},
		"nothing typed": {"", "", Mistakes{"current": "Enter your current password.", "next": "Use at least 10 characters."}},
		"the same one":  {"mangoes and rice", "mangoes and rice", Mistakes{"next": "Use another password than before."}},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			if got := ReadNewPassword(test.current, test.next, "Ana", "ana@example.com"); !maps.Equal(got, test.want) {
				t.Errorf("got %v, want %v", got, test.want)
			}
		})
	}
}
