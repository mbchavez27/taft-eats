package photo

import (
	"errors"
	"testing"
)

func TestCheck(t *testing.T) {
	tests := map[string]struct {
		width, height int
		want          error
	}{
		"the smallest one":      {300, 300, nil},
		"too narrow":            {299, 2000, TooSmall},
		"too low":               {2000, 299, TooSmall},
		"nothing":               {0, 0, TooSmall},
		"the best phones":       {8160, 6120, nil},
		"too many pixels":       {10_000, 5001, TooLarge},
		"claims to be enormous": {1 << 31, 1 << 31, TooLarge},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			if got := Check(test.width, test.height); !errors.Is(got, test.want) {
				t.Errorf("got %v, want %v", got, test.want)
			}
		})
	}
}

func TestIsSize(t *testing.T) {
	for name, want := range map[string]bool{"small": true, "medium": true, "large": true, "": false, "original": false, "../small": false} {
		if IsSize(name) != want {
			t.Errorf("%q: want %v", name, want)
		}
	}
}
