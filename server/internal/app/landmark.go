// Package app has what people can do with Taft Eats, without knowing about HTTP or Postgres.
package app

// Landmark is a spot students know, for finding food near it.
type Landmark struct {
	ID       string
	Name     string
	FullName string
	// Kind is "building", with food inside it, or "school", with food near it.
	Kind string
	// IsCampus marks the one place every walk is measured from.
	IsCampus  bool
	Latitude  float64
	Longitude float64
}
