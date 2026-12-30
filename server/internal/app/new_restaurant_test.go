package app

import (
	"errors"
	"reflect"
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/domain/restaurant"
)

func TestAddRestaurant(t *testing.T) {
	fields := restaurant.NewFields{
		Name: "Kuya's Grill", Cuisine: "Filipino", Photos: []string{"front"}, MenuPhotos: []string{"board"}, Cheapest: "80", Priciest: "120",
		Dishes:     []restaurant.DishFields{{Name: "Lomi", Group: "Noodles", Price: "85"}, {Name: "Turon", Group: "Snacks", Price: "25"}, {Name: "Pancit", Group: "noodles", Price: "60"}},
		Hours:      restaurant.HoursFields{IsSame: true, Opens: "08:00", Closes: "21:00", Days: [7]restaurant.DayFields{{IsOpen: true}}},
		BuildingID: "agno", Pin: &restaurant.Location{Latitude: 14.5676, Longitude: 120.991},
	}
	moment := NewRestaurantMoment{
		Landmarks:  []Landmark{{ID: "agno", Name: "Agno", Kind: "building", IsCampus: true, Latitude: 14.5676, Longitude: 120.991}},
		FreePhotos: []string{"front", "board"}, AddedToday: restaurantsPerDay - 1,
	}
	store := &fakePosts{newMoment: moment}
	added, err := NewPosting(store, onlyAna{}, sundayNight).AddRestaurant(t.Context(), "ana's", fields)
	want := Restaurant{
		ID: "kuyas-grill", Name: "Kuya's Grill", Cuisine: "Filipino", PriceMin: 80, PriceMax: 120, WalkMinutes: 1, Latitude: 14.5676, Longitude: 120.991, LandmarkID: "agno",
		Hours: [7]*DayHours{{Opens: "08:00", Closes: "21:00"}}, Photos: []Photo{{ID: "front"}}, MenuPhotos: []Photo{{ID: "board"}},
		Menu: []MenuGroup{{Name: "Noodles", Items: []MenuItem{{Name: "Lomi", Price: 85}, {Name: "Pancit", Price: 60}}}, {Name: "Snacks", Items: []MenuItem{{Name: "Turon", Price: 25}}}},
	}
	if err != nil || !reflect.DeepEqual(added, want) || !reflect.DeepEqual(store.place, want) {
		t.Errorf("got  %+v, %v\nwant %+v", added, err, want)
	}
	if store.dishBy != "ana" || !store.since.Equal(mondayInManila) {
		t.Errorf("saved by %q since %v", store.dishBy, store.since)
	}

	full := moment
	full.AddedToday = restaurantsPerDay
	twin := moment
	twin.Places = []restaurant.Place{{ID: "kuyas-grill", Name: "Kuya's Grill", LandmarkID: "agno"}}
	for name, test := range map[string]struct {
		token  string
		moment NewRestaurantMoment
		want   error
	}{
		"nobody":              {"", moment, ErrNotSignedIn},
		"the last of the day": {"ana's", full, DailyLimitError{Most: 15, Of: "restaurants"}},
		"a twin":              {"ana's", twin, MistakesError{map[string]string{"name": "Kuya's Grill is already here."}}},
	} {
		t.Run(name, func(t *testing.T) {
			store := &fakePosts{newMoment: test.moment}
			got, err := NewPosting(store, onlyAna{}, sundayNight).AddRestaurant(t.Context(), test.token, fields)
			var form, wantForm MistakesError
			isSame := errors.Is(err, test.want) || (errors.As(err, &form) && errors.As(test.want, &wantForm) && reflect.DeepEqual(form.Mistakes, wantForm.Mistakes))
			if !isSame || got.ID != "" || store.place.ID != "" {
				t.Errorf("got %+v, %v, want %v", got, err, test.want)
			}
		})
	}
}
