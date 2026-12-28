package restaurant

import (
	"maps"
	"strings"
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
)

var menu = []MenuGroup{{Name: "Snacks", Dishes: []string{"Turon"}}, {Name: "Drinks", Dishes: []string{"Iced tea"}}}

func TestReadDish(t *testing.T) {
	const made = "This doesn't look real. Check it and try again."
	tests := map[string]struct {
		fields DishFields
		want   Dish
	}{
		"for a group on the menu":      {DishFields{Name: "Banana cue", Price: "20", Group: "Snacks"}, Dish{Group: "Snacks", Name: "Banana cue", Price: 20}},
		"tidies every box":             {DishFields{Name: "  Banana   cue ", Price: " ₱1,200 ", Group: " snacks", Description: " Fried  banana "}, Dish{Group: "Snacks", Name: "Banana cue", Price: 1200, Description: "Fried banana"}},
		"a new group":                  {DishFields{Name: "Turon", Price: "5", Group: "Sweets"}, Dish{Group: "Sweets", Name: "Turon", Price: 5}},
		"the same name somewhere else": {DishFields{Name: "Turon", Price: "10000", Group: "Drinks"}, Dish{Group: "Drinks", Name: "Turon", Price: 10000}},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			if got, mistakes := ReadDish(test.fields, menu); got != test.want || len(mistakes) > 0 {
				t.Errorf("got %+v, %v", got, mistakes)
			}
		})
	}

	refused := map[string]struct {
		fields DishFields
		want   typed.Mistakes
	}{
		"every empty box": {DishFields{Name: " "}, typed.Mistakes{"name": "Enter the name of the item.", "price": "Whole pesos, 5 to 10,000.", "groupName": "Choose a food type, or name a new one."}},
		"made-up words":   {DishFields{Name: "asdf", Price: "20", Group: "hahaha", Description: "aaaaa"}, typed.Mistakes{"name": made, "groupName": made, "description": made}},
		"a twin":          {DishFields{Name: "TURON", Price: "20", Group: "snacks"}, typed.Mistakes{"name": "Turon is already in Snacks."}},
		"far too long": {
			DishFields{Name: strings.Repeat("Rice ", 17), Price: "20", Group: strings.Repeat("Rice ", 9), Description: strings.Repeat("Rice ", 25)},
			typed.Mistakes{"name": "Use 80 characters at most.", "groupName": "Use 40 characters at most.", "description": "Use 120 characters at most."},
		},
	}
	for name, test := range refused {
		t.Run(name, func(t *testing.T) {
			if _, got := ReadDish(test.fields, menu); !maps.Equal(got, test.want) {
				t.Errorf("got %v, want %v", got, test.want)
			}
		})
	}

	for _, price := range []string{"", "0", "4", "-5", "12.50", "10001", "99999999999999999999", "free"} {
		if _, got := ReadDish(DishFields{Name: "Banana cue", Price: price, Group: "Snacks"}, menu); got["price"] == "" || len(got) != 1 {
			t.Errorf("%q: got %v", price, got)
		}
	}
}
