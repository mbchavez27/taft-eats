package seed

import (
	"encoding/json"
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/app"
)

func TestLoad(t *testing.T) {
	samples, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	var data sampleData
	if err := json.Unmarshal(sampleFile, &data); err != nil {
		t.Fatal(err)
	}

	people := map[string]bool{}
	emails := map[string]bool{}
	for _, person := range samples.Accounts {
		if people[person.ID.String()] || emails[person.Email] {
			t.Errorf("%s is there twice", person.Name)
		}
		people[person.ID.String()] = true
		emails[person.Email] = true
	}

	counts := map[string]*app.StarCounts{}
	wrote := map[string]bool{}
	for _, review := range samples.Reviews {
		key := review.RestaurantID + " " + review.AuthorID.String()
		if wrote[key] {
			t.Errorf("two reviews by one person: %s", key)
		}
		wrote[key] = true
		if !people[review.AuthorID.String()] {
			t.Errorf("nobody wrote %q", review.Text)
		}
		if counts[review.RestaurantID] == nil {
			counts[review.RestaurantID] = &app.StarCounts{}
		}
		counts[review.RestaurantID].Add(review.Stars, 1)
	}
	for _, place := range data.Restaurants {
		got := app.StarCounts{}
		if counts[place.ID] != nil {
			got = *counts[place.ID]
		}
		if got != place.StarCounts {
			t.Errorf("%s has stars %v, want %v", place.ID, got, place.StarCounts)
		}
	}
	if len(samples.Restaurants) != len(data.Restaurants) || len(samples.Restaurants) == 0 {
		t.Errorf("got %d places", len(samples.Restaurants))
	}
}
