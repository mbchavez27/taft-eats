// Package restaurant has the rules for places and their menus.
package restaurant

import (
	"fmt"
	"regexp"
	"strconv"
	"strings"
	"unicode"

	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
)

// The same as in the client.
const (
	lowestPrice          = 5
	highestPrice         = 10_000
	maxDishLength        = 80
	maxGroupLength       = 40
	maxDescriptionLength = 120
)

// Dish is one item for a menu, with its price in pesos.
type Dish struct {
	Group string
	Name  string
	Price int
	// Can be empty.
	Description string
}

// DishFields is what someone typed, before any checks.
type DishFields struct{ Name, Price, Group, Description string }

// MenuGroup is what a menu already has of one kind.
type MenuGroup struct {
	Name   string
	Dishes []string
}

// ReadDish tidies a dish for a menu, and finds what is wrong. A group that is there already keeps its own spelling.
func ReadDish(fields DishFields, menu []MenuGroup) (Dish, typed.Mistakes) {
	dish := Dish{Group: typed.Line(fields.Group), Name: typed.Line(fields.Name), Price: readPrice(fields.Price), Description: typed.Line(fields.Description)}
	mistakes := typed.Mistakes{}
	mistakes.Add("name", nameMistake(dish.Name))
	if dish.Price == 0 {
		mistakes.Add("price", "Whole pesos, 5 to 10,000.")
	}
	if dish.Description != "" {
		mistakes.Add("description", wordsMistake(dish.Description, maxDescriptionLength))
	}

	group := findGroup(menu, dish.Group)
	if group == nil {
		mistakes.Add("groupName", groupMistake(dish.Group))
		return dish, mistakes
	}
	dish.Group = group.Name
	for _, other := range group.Dishes {
		if typed.SameName(other, dish.Name) {
			mistakes.Add("name", fmt.Sprintf("%s is already in %s.", other, group.Name))
		}
	}
	return dish, mistakes
}

func nameMistake(name string) string {
	if name == "" {
		return "Enter the name of the item."
	}
	return wordsMistake(name, maxDishLength)
}

func groupMistake(name string) string {
	if name == "" {
		return "Choose a food type, or name a new one."
	}
	return wordsMistake(name, maxGroupLength)
}

func wordsMistake(text string, most int) string {
	if mistake := typed.TooLong(text, most); mistake != "" {
		return mistake
	}
	return typed.Nonsense(text)
}

func findGroup(menu []MenuGroup, name string) *MenuGroup {
	for i := range menu {
		if typed.SameName(menu[i].Name, name) {
			return &menu[i]
		}
	}
	return nil
}

var fewDigits = regexp.MustCompile(`^[0-9]{1,5}$`)

// readPrice forgives "₱1,200", and gives 0 when food around Taft can't cost that.
func readPrice(text string) int {
	digits := strings.Map(func(r rune) rune {
		if r == '₱' || r == ',' || unicode.IsSpace(r) {
			return -1
		}
		return r
	}, text)
	if !fewDigits.MatchString(digits) {
		return 0
	}
	price, err := strconv.Atoi(digits)
	if err != nil || price < lowestPrice || price > highestPrice {
		return 0
	}
	return price
}
