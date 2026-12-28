package restaurant

import (
	"maps"
	"reflect"
	"slices"
	"strings"
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
)

var (
	agno      = Location{14.5677, 120.9911}
	dlsu      = Location{14.5648, 120.9932}
	landmarks = []Landmark{
		{ID: "agno", Name: "Agno", IsBuilding: true, Location: Location{14.5676, 120.991}},
		{ID: "dlsu", Name: "DLSU", IsCampus: true, Location: dlsu},
	}
)

// read starts from a place that is fine.
func read(change func(*NewFields), places ...Place) (New, typed.Mistakes) {
	pin := agno
	fields := NewFields{
		Name: "  Kuya's   Grill ", Cuisine: "filipino", Photos: []string{"front"}, MenuPhotos: []string{"board"},
		Dishes:   []DishFields{{Name: " Lomi ", Group: "Noodles and pasta", Price: "₱85"}},
		Cheapest: "₱80", Priciest: "1,200", Hours: everyDay("08:00", "21:00"), BuildingID: "agno", WhereToLook: " Stall  3 ", Pin: &pin,
	}
	if change != nil {
		change(&fields)
	}
	return ReadNew(fields, Around{Places: places, Landmarks: landmarks, FreePhotos: []string{"front", "board", "spare"}})
}

func TestReadNew(t *testing.T) {
	got, mistakes := read(nil)
	day := &DayHours{"08:00", "21:00"}
	want := New{
		ID: "kuyas-grill", Name: "Kuya's Grill", Cuisine: "filipino", PriceMin: 80, PriceMax: 1200, WalkMinutes: 6, Location: agno,
		WhereToLook: "Stall 3", LandmarkID: "agno", Hours: Week{day, day, day, day, day, day, day},
		Dishes: []Dish{{Group: "Noodles and pasta", Name: "Lomi", Price: 85}}, Photos: []string{"front"}, MenuPhotos: []string{"board"},
	}
	if !reflect.DeepEqual(got, want) || len(mistakes) > 0 {
		t.Errorf("got %+v, %v\nwant %+v", got, mistakes, want)
	}

	street, mistakes := read(func(f *NewFields) { f.BuildingID, f.Pin, f.WhereToLook = "none", &dlsu, " " })
	if street.LandmarkID != "" || street.WalkMinutes != 1 || street.WhereToLook != "" || len(mistakes) > 0 {
		t.Errorf("on the street: got %+v, %v", street, mistakes)
	}
	rows, mistakes := read(func(f *NewFields) {
		f.Dishes = []DishFields{{Group: "Snacks"}, {Name: "Tapa", Group: "Snacks", Price: "95"}, {Name: "Turon", Group: "snacks", Price: "25"}}
	})
	if want := []Dish{{Group: "Snacks", Name: "Tapa", Price: 95}, {Group: "Snacks", Name: "Turon", Price: 25}}; !slices.Equal(rows.Dishes, want) || len(mistakes) > 0 {
		t.Errorf("with an empty row: got %+v, %v", rows.Dishes, mistakes)
	}
	if got, mistakes := read(nil, Place{ID: "other", Name: "Other", Cuisine: "Filipino"}); got.Cuisine != "Filipino" || len(mistakes) > 0 {
		t.Errorf("a kind that is there: got %q, %v", got.Cuisine, mistakes)
	}
}

func TestReadNewRefuses(t *testing.T) {
	const (
		made  = "This doesn't look real. Check it and try again."
		price = "Whole pesos, 5 to 10,000."
		gone  = "A photo is gone. Remove them, then add them again."
	)
	lomi := DishFields{Name: "Lomi", Group: "Snacks", Price: "85"}
	tests := map[string]struct {
		change func(*NewFields)
		want   typed.Mistakes
	}{
		"every empty box": {func(f *NewFields) { *f = NewFields{Name: " ", Dishes: []DishFields{{Price: " "}}} }, typed.Mistakes{
			"name": "Enter the name of the place.", "cuisine": "Choose a kind of food, or name another one.",
			"photos": "Add at least one photo.", "menuPhotos": "Add at least one picture of the menu.",
			"dishes.0.name": "Add at least one dish.", "dishes.0.price": price, "dishes.0.groupName": "Choose a food type.",
			"cheapest": price, "priciest": price, "hours.days": "Choose at least one day.",
			"pin": "Use your location, or move the map until the pin is on the door.", "buildingId": "Choose a building, or that it isn't in one.",
		}},
		"no dishes":            {func(f *NewFields) { f.Dishes = nil }, typed.Mistakes{"dishes.0.name": "Add at least one dish.", "dishes.0.price": price, "dishes.0.groupName": "Choose a food type."}},
		"half a dish":          {func(f *NewFields) { f.Dishes = []DishFields{lomi, {Name: "Tapa", Group: "Snacks"}} }, typed.Mistakes{"dishes.1.price": price}},
		"the same dish twice":  {func(f *NewFields) { f.Dishes = []DishFields{lomi, {Name: "lomi", Group: "snacks", Price: "90"}} }, typed.Mistakes{"dishes.1.name": "Lomi is already in Snacks."}},
		"too many dishes":      {func(f *NewFields) { f.Dishes = make([]DishFields, 11) }, typed.Mistakes{"dishes.0.name": "Add 10 dishes at most."}},
		"cheaper than the low": {func(f *NewFields) { f.Cheapest, f.Priciest = "1,000", "999" }, typed.Mistakes{"priciest": "Enter ₱1,000 or more."}},
		"wrong hours":          {func(f *NewFields) { f.Hours.Opens = "late" }, typed.Mistakes{"hours.opens": "Enter when it opens."}},
		"made-up words":        {func(f *NewFields) { f.Name, f.Cuisine, f.WhereToLook = "asdfgh", "test", "hahaha" }, typed.Mistakes{"name": made, "cuisine": made, "whereToLook": made}},
		"far too long": {
			func(f *NewFields) {
				f.Name, f.Cuisine, f.WhereToLook = strings.Repeat("Rice ", 17), strings.Repeat("Rice ", 7), strings.Repeat("Rice ", 21)
			},
			typed.Mistakes{"name": "Use 80 characters at most.", "cuisine": "Use 30 characters at most.", "whereToLook": "Use 100 characters at most."},
		},
		"a school as a building": {func(f *NewFields) { f.BuildingID = "dlsu" }, typed.Mistakes{"buildingId": "Choose a building, or that it isn't in one."}},
		"a pin in another city":  {func(f *NewFields) { f.Pin, f.BuildingID = &Location{14.65, 121.03}, "none" }, typed.Mistakes{"pin": "This is too far from Taft. Move the pin closer."}},
		"a pin off the building": {func(f *NewFields) { f.Pin = &dlsu }, typed.Mistakes{"pin": "The pin is too far from Agno."}},
		"someone else's photo":   {func(f *NewFields) { f.Photos = []string{"front", "theirs"} }, typed.Mistakes{"photos": gone}},
		"one photo at two spots": {func(f *NewFields) { f.MenuPhotos = []string{"front"} }, typed.Mistakes{"menuPhotos": gone}},
		"the same photo twice":   {func(f *NewFields) { f.Photos = []string{"front", "front"} }, typed.Mistakes{"photos": gone}},
		"too many photos":        {func(f *NewFields) { f.Photos = make([]string, 4) }, typed.Mistakes{"photos": "Add 3 at most."}},
		"too many menu pictures": {func(f *NewFields) { f.MenuPhotos = make([]string, 11) }, typed.Mistakes{"menuPhotos": "Add 10 at most."}},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			if _, got := read(test.change); !maps.Equal(got, test.want) {
				t.Errorf("got  %v\nwant %v", got, test.want)
			}
		})
	}
}

func TestTwins(t *testing.T) {
	kuya := Place{ID: "kuyas-grill", Name: "Kuya's Grill", LandmarkID: "agno", Location: agno}
	outside, hidden := kuya, kuya
	outside.LandmarkID = ""
	hidden.IsHidden = true
	onStreet := func(f *NewFields) { f.BuildingID = "none" }
	atCampus := func(f *NewFields) { f.BuildingID, f.Pin = "none", &dlsu }
	farCorner := func(f *NewFields) { f.Pin = &Location{14.5696, 120.9911} }
	tests := map[string]struct {
		change func(*NewFields)
		there  Place
		id     string
	}{
		"the same building":       {func(f *NewFields) { f.Name = "KUYA'S GRILL" }, kuya, ""},
		"far across the building": {farCorner, kuya, ""},
		"the same spot":           {onStreet, outside, ""},
		"somewhere else":          {atCampus, kuya, "kuyas-grill-2"},
		// The address stays taken, or old links would show another place.
		"where one is hidden": {nil, hidden, "kuyas-grill-2"},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			got, mistakes := read(test.change, test.there)
			if test.id == "" {
				if want := (typed.Mistakes{"name": "Kuya's Grill is already here."}); !maps.Equal(mistakes, want) {
					t.Errorf("got %v, want %v", mistakes, want)
				}
				return
			}
			if got.ID != test.id || len(mistakes) > 0 {
				t.Errorf("got %q, %v", got.ID, mistakes)
			}
		})
	}
	for name, id := range map[string]string{"Niño Café": "nino-cafe", "李記": "place", "-2F- Grill & Bar!": "2f-grill-bar", "Ate’s": "ates"} {
		if got, _ := read(func(f *NewFields) { f.Name = name }); got.ID != id {
			t.Errorf("%q became %q, want %q", name, got.ID, id)
		}
	}
}
