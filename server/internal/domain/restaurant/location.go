package restaurant

import "math"

// The same as in the client.
const (
	metersPerDegree = 111_195
	// Most people walk about 80 meters a minute.
	metersPerMinute = 80
	// Streets are longer than a straight line.
	detour           = 1.3
	aroundTaftMeters = 3000
	// Two doors closer than this, with one name, are the same place.
	sameSpotMeters = 100
	// Farther than this, the pin can't be inside the building.
	insideMeters = 300
)

// Location is a spot on the map.
type Location struct{ Latitude, Longitude float64 }

// metersTo treats the ground as flat, which is accurate enough within a city.
func (l Location) metersTo(other Location) float64 {
	north := (l.Latitude - other.Latitude) * metersPerDegree
	east := (l.Longitude - other.Longitude) * metersPerDegree * math.Cos(l.Latitude*math.Pi/180)
	return math.Hypot(north, east)
}

func (l Location) walkMinutesTo(other Location) int {
	return max(1, int(math.Round(l.metersTo(other)*detour/metersPerMinute)))
}

// Landmark is a building with food inside it, or a school with food near it.
type Landmark struct {
	ID, Name   string
	IsBuilding bool
	// The one place every walk is measured from.
	IsCampus bool
	Location Location
}

func isAroundTaft(pin Location, landmarks []Landmark) bool {
	for _, landmark := range landmarks {
		if landmark.Location.metersTo(pin) <= aroundTaftMeters {
			return true
		}
	}
	return false
}
