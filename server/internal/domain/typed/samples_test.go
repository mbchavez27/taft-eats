// The samples know the other packages, which know this one, so this test stands outside.
package typed_test

import (
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
	"github.com/mbchavez27/taft-eats/server/seed"
)

func TestSamplesMakeSense(t *testing.T) {
	samples, err := seed.Load()
	if err != nil {
		t.Fatal(err)
	}
	for _, place := range samples.Restaurants {
		words := []string{place.Name, place.Cuisine}
		for _, group := range place.Menu {
			words = append(words, group.Name)
			for _, item := range group.Items {
				words = append(words, item.Name)
			}
		}
		for _, word := range words {
			if got := typed.Nonsense(word); got != "" {
				t.Errorf("%q in %s: %s", word, place.Name, got)
			}
		}
	}
}
