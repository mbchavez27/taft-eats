package app

// Restaurant is everything people can see about a place, except its reviews.
type Restaurant struct {
	ID      string
	Name    string
	Cuisine string
	// Typical spend per person, in pesos.
	PriceMin    int
	PriceMax    int
	WalkMinutes int
	Latitude    float64
	Longitude   float64
	// Empty until someone adds it.
	Address string
	// What a map can't tell, such as the floor or the stall. Can be empty.
	WhereToLook string
	// The building it is inside, or empty.
	LandmarkID string
	// From Monday to Sunday, with nil for a day it stays closed.
	Hours     [7]*DayHours
	IsClaimed bool
	// Short facts, most useful first.
	Tags []string
	Menu []MenuGroup
	// The first one is the cover.
	Photos     []Photo
	MenuPhotos []Photo
	Stars      StarCounts
}

// Photo has one of these.
type Photo struct {
	// Of a photo that someone added.
	ID string
	// The start of the address of a file of the client. Only for the samples.
	Sample string
}

// DayHours has 24-hour times, such as "08:00". Closing at or before opening means the next day.
type DayHours struct{ Opens, Closes string }

// MenuGroup is food of one kind, such as "Rice meals".
type MenuGroup struct {
	Name  string
	Items []MenuItem
}

// MenuItem is one dish, with its price in pesos.
type MenuItem struct {
	Name  string
	Price int
	// Only when the name doesn't explain the food.
	Description string
}

// StarCounts is how many reviews gave 5, 4, 3, 2 and 1 stars, in that order.
type StarCounts [5]int

// Add counts more reviews with this many stars.
func (c *StarCounts) Add(stars, reviews int) { c[5-stars] += reviews }

// Total is the number of reviews.
func (c StarCounts) Total() int {
	total := 0
	for _, count := range c {
		total += count
	}
	return total
}

// Average is false without any reviews.
func (c StarCounts) Average() (float64, bool) {
	total := c.Total()
	if total == 0 {
		return 0, false
	}
	sum := 0
	for i, count := range c {
		sum += (5 - i) * count
	}
	return float64(sum) / float64(total), true
}
