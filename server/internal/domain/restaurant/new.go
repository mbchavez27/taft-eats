package restaurant

import (
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode"

	"golang.org/x/text/unicode/norm"

	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
)

// The same as in the client.
const (
	maxNameLength        = 80
	maxCuisineLength     = 30
	maxWhereToLookLength = 100
	maxPhotos            = 3
	maxMenuPhotos        = 10
	maxNewDishes         = 10
	// What someone chooses for a place on the street.
	noBuilding = "none"
	wrongPrice = "Whole pesos, 5 to 10,000."
)

// NewFields is what someone typed and picked for a place, before any checks.
type NewFields struct {
	Name, Cuisine string
	// The ids of what they sent before.
	Photos, MenuPhotos []string
	Dishes             []DishFields
	Cheapest, Priciest string
	Hours              HoursFields
	BuildingID         string
	// The only one that can stay empty.
	WhereToLook string
	// The exact door.
	Pin *Location
}

// Place is one that is already there.
type Place struct {
	ID, Name, Cuisine string
	// The building it is inside, or empty.
	LandmarkID string
	Location   Location
	// Nobody sees a hidden one, but it keeps its address.
	IsHidden bool
}

// Around is what a new place has to fit in with.
type Around struct {
	Places    []Place
	Landmarks []Landmark
	// The ids of photos that this person added, and that no place has yet.
	FreePhotos []string
}

// New is a place that passed every check.
type New struct {
	// Readable, for its address.
	ID, Name, Cuisine  string
	PriceMin, PriceMax int
	WalkMinutes        int
	Location           Location
	WhereToLook        string
	// The building it is inside, or empty.
	LandmarkID         string
	Hours              Week
	Dishes             []Dish
	Photos, MenuPhotos []string
}

// ReadNew tidies a new place, and finds what is wrong. Boxes inside a part have the part in front, such as "dishes.0.name".
func ReadNew(fields NewFields, around Around) (New, typed.Mistakes) {
	mistakes := typed.Mistakes{}
	place := New{
		Name: typed.Line(fields.Name), Cuisine: typed.Line(fields.Cuisine), WhereToLook: typed.Line(fields.WhereToLook),
		PriceMin: readPrice(fields.Cheapest), PriceMax: readPrice(fields.Priciest), Photos: fields.Photos, MenuPhotos: fields.MenuPhotos,
	}
	mistakes.Add("name", neededMistake(place.Name, "Enter the name of the place.", maxNameLength))
	mistakes.Add("cuisine", neededMistake(place.Cuisine, "Choose a kind of food, or name another one.", maxCuisineLength))
	if place.WhereToLook != "" {
		mistakes.Add("whereToLook", wordsMistake(place.WhereToLook, maxWhereToLookLength))
	}
	checkPrices(mistakes, place.PriceMin, place.PriceMax)

	free := slices.Clone(around.FreePhotos)
	mistakes.Add("photos", takePhotos(&free, fields.Photos, maxPhotos, "Add at least one photo."))
	mistakes.Add("menuPhotos", takePhotos(&free, fields.MenuPhotos, maxMenuPhotos, "Add at least one picture of the menu."))

	var hoursMistakes, dishMistakes typed.Mistakes
	place.Hours, hoursMistakes = ReadHours(fields.Hours)
	addPart(mistakes, "hours", hoursMistakes)
	place.Dishes, dishMistakes = readDishes(fields.Dishes)
	addPart(mistakes, "dishes", dishMistakes)

	building := findBuilding(around.Landmarks, fields.BuildingID)
	if building != nil {
		place.LandmarkID = building.ID
	} else if fields.BuildingID != noBuilding {
		mistakes.Add("buildingId", "Choose a building, or that it isn't in one.")
	}
	mistakes.Add("pin", pinMistake(fields.Pin, building, around.Landmarks))
	if fields.Pin != nil {
		place.Location = *fields.Pin
		place.WalkMinutes = walkFromCampus(place.Location, around.Landmarks)
	}

	if twin := around.findTwin(place, fields.Pin != nil); twin != nil {
		mistakes.Add("name", twin.Name+" is already here.")
	}
	place.Cuisine = around.spell(place.Cuisine)
	place.ID = around.freeID(place.Name)
	return place, mistakes
}

func neededMistake(text, missing string, most int) string {
	if text == "" {
		return missing
	}
	return wordsMistake(text, most)
}

func checkPrices(mistakes typed.Mistakes, cheapest, priciest int) {
	if cheapest == 0 {
		mistakes.Add("cheapest", wrongPrice)
	}
	if priciest == 0 {
		mistakes.Add("priciest", wrongPrice)
	} else if priciest < cheapest {
		mistakes.Add("priciest", fmt.Sprintf("Enter %s or more.", pesos(cheapest)))
	}
}

// pesos writes "₱1,200".
func pesos(amount int) string {
	if amount < 1000 {
		return fmt.Sprintf("₱%d", amount)
	}
	return fmt.Sprintf("₱%d,%03d", amount/1000, amount%1000)
}

// takePhotos uses up the free ones, so no photo is ever at two spots.
func takePhotos(free *[]string, chosen []string, most int, missing string) string {
	if len(chosen) == 0 {
		return missing
	}
	if len(chosen) > most {
		return fmt.Sprintf("Add %d at most.", most)
	}
	for _, id := range chosen {
		at := slices.Index(*free, id)
		if at < 0 {
			return "A photo is gone. Remove them, then add them again."
		}
		*free = slices.Delete(*free, at, at+1)
	}
	return ""
}

func addPart(mistakes typed.Mistakes, part string, inside typed.Mistakes) {
	for box, mistake := range inside {
		mistakes.Add(part+"."+box, mistake)
	}
}

// readDishes skips empty rows, but wants at least one dish.
func readDishes(rows []DishFields) ([]Dish, typed.Mistakes) {
	if len(rows) > maxNewDishes {
		return nil, typed.Mistakes{"0.name": fmt.Sprintf("Add %d dishes at most.", maxNewDishes)}
	}
	var dishes []Dish
	var menu []MenuGroup
	mistakes := typed.Mistakes{}
	for i, row := range rows {
		if typed.Line(row.Name) == "" && typed.Line(row.Price) == "" {
			continue
		}
		dish, wrong := ReadDish(row, menu)
		addPart(mistakes, fmt.Sprint(i), wrong)
		if len(wrong) > 0 {
			continue
		}
		dishes = append(dishes, dish)
		menu = addToMenu(menu, dish)
	}
	if len(dishes) == 0 && len(mistakes) == 0 {
		mistakes = typed.Mistakes{"0.name": "Add at least one dish.", "0.price": wrongPrice}
		if len(rows) == 0 || rows[0].Group == "" {
			mistakes.Add("0.groupName", "Choose a food type.")
		}
	}
	return dishes, mistakes
}

func addToMenu(menu []MenuGroup, dish Dish) []MenuGroup {
	group := findGroup(menu, dish.Group)
	if group == nil {
		return append(menu, MenuGroup{Name: dish.Group, Dishes: []string{dish.Name}})
	}
	group.Dishes = append(group.Dishes, dish.Name)
	return menu
}

func findBuilding(landmarks []Landmark, id string) *Landmark {
	for i := range landmarks {
		if landmarks[i].IsBuilding && landmarks[i].ID == id {
			return &landmarks[i]
		}
	}
	return nil
}

func pinMistake(pin *Location, building *Landmark, landmarks []Landmark) string {
	switch {
	case pin == nil:
		return "Use your location, or move the map until the pin is on the door."
	case !isAroundTaft(*pin, landmarks):
		return "This is too far from Taft. Move the pin closer."
	case building != nil && building.Location.metersTo(*pin) > insideMeters:
		return fmt.Sprintf("The pin is too far from %s.", building.Name)
	}
	return ""
}

func walkFromCampus(pin Location, landmarks []Landmark) int {
	for _, landmark := range landmarks {
		if landmark.IsCampus {
			return landmark.Location.walkMinutesTo(pin)
		}
	}
	return 1
}

// findTwin looks for the same name in the same building or at the same spot.
func (a Around) findTwin(place New, hasPin bool) *Place {
	for i, other := range a.Places {
		if other.IsHidden || !typed.SameName(other.Name, place.Name) {
			continue
		}
		isInside := place.LandmarkID != "" && other.LandmarkID == place.LandmarkID
		if isInside || (hasPin && other.Location.metersTo(place.Location) <= sameSpotMeters) {
			return &a.Places[i]
		}
	}
	return nil
}

// spell uses the spelling of a kind of food that is there already, so nobody has to choose between "Thai" and "thai".
func (a Around) spell(cuisine string) string {
	for _, other := range a.Places {
		if !other.IsHidden && typed.SameName(other.Cuisine, cuisine) {
			return other.Cuisine
		}
	}
	return cuisine
}

var notInAddress = regexp.MustCompile(`[^a-z0-9]+`)

// freeID turns "Kuya's Grill" into "kuyas-grill", or "kuyas-grill-2" when that is taken.
func (a Around) freeID(name string) string {
	plain := strings.Map(func(r rune) rune {
		if unicode.IsMark(r) || r == '\'' || r == '’' {
			return -1
		}
		return unicode.ToLower(r)
	}, norm.NFD.String(name))
	base := strings.Trim(notInAddress.ReplaceAllString(plain, "-"), "-")
	if base == "" {
		base = "place"
	}
	id := base
	for number := 2; a.isTaken(id); number++ {
		id = fmt.Sprintf("%s-%d", base, number)
	}
	return id
}

func (a Around) isTaken(id string) bool {
	return slices.ContainsFunc(a.Places, func(place Place) bool { return place.ID == id })
}
