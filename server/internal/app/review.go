package app

// Review is what one person thinks of one place.
type Review struct {
	ID           string
	RestaurantID string
	AuthorID     string
	Author       string
	// From 1 to 5.
	Stars int
	Text  string
	// The day in Manila, such as "2026-11-05".
	Date string
}

// Student is what everyone may see of a person. Never add their email or how they sign in.
type Student struct {
	ID   string
	Name string
	// Can be empty.
	Bio string
	// What their school badge says, or empty.
	School string
	// Newest first.
	Reviews []Review
}
