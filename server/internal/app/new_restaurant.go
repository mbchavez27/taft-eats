package app

import (
	"context"

	"github.com/mbchavez27/taft-eats/server/internal/domain/restaurant"
)

// NewRestaurantMoment is what there is while nobody else can add a place.
type NewRestaurantMoment struct {
	// Hidden ones too.
	Places    []restaurant.Place
	Landmarks []Landmark
	// The ids of photos that the person added, and that no place has yet.
	FreePhotos []string
	// How many places they already added today.
	AddedToday int
}

// AddRestaurant gives the new place, which everyone sees right away.
func (p *Posting) AddRestaurant(ctx context.Context, token string, fields restaurant.NewFields) (Restaurant, error) {
	person, err := p.people.Whose(ctx, token)
	if err != nil {
		return Restaurant{}, err
	}
	var added Restaurant
	now := p.now()
	err = p.store.AddRestaurant(ctx, person.ID, now, startOfDay(now), func(moment NewRestaurantMoment) (Restaurant, error) {
		around := restaurant.Around{Places: moment.Places, Landmarks: landmarksOf(moment.Landmarks), FreePhotos: moment.FreePhotos}
		place, mistakes := restaurant.ReadNew(fields, around)
		if len(mistakes) > 0 {
			return Restaurant{}, MistakesError{mistakes}
		}
		if moment.AddedToday >= restaurantsPerDay {
			return Restaurant{}, DailyLimitError{Most: restaurantsPerDay, Of: "restaurants"}
		}
		added = restaurantFrom(place)
		return added, nil
	})
	if err != nil {
		return Restaurant{}, err
	}
	return added, nil
}

func landmarksOf(landmarks []Landmark) []restaurant.Landmark {
	turned := make([]restaurant.Landmark, len(landmarks))
	for i, l := range landmarks {
		turned[i] = restaurant.Landmark{
			ID: l.ID, Name: l.Name, IsBuilding: l.Kind == "building", IsCampus: l.IsCampus,
			Location: restaurant.Location{Latitude: l.Latitude, Longitude: l.Longitude},
		}
	}
	return turned
}

func restaurantFrom(place restaurant.New) Restaurant {
	turned := Restaurant{
		ID: place.ID, Name: place.Name, Cuisine: place.Cuisine, PriceMin: place.PriceMin, PriceMax: place.PriceMax, WalkMinutes: place.WalkMinutes,
		Latitude: place.Location.Latitude, Longitude: place.Location.Longitude, WhereToLook: place.WhereToLook, LandmarkID: place.LandmarkID,
		Menu: menuFrom(place.Dishes), Photos: photosFrom(place.Photos), MenuPhotos: photosFrom(place.MenuPhotos),
	}
	for i, day := range place.Hours {
		if day != nil {
			turned.Hours[i] = &DayHours{Opens: day.Opens, Closes: day.Closes}
		}
	}
	return turned
}

// menuFrom puts dishes of one kind together, the kind that was typed first at the top.
func menuFrom(dishes []restaurant.Dish) []MenuGroup {
	var menu []MenuGroup
	at := map[string]int{}
	for _, dish := range dishes {
		index, isThere := at[dish.Group]
		if !isThere {
			index = len(menu)
			at[dish.Group] = index
			menu = append(menu, MenuGroup{Name: dish.Group})
		}
		menu[index].Items = append(menu[index].Items, MenuItem{Name: dish.Name, Price: dish.Price, Description: dish.Description})
	}
	return menu
}

func photosFrom(ids []string) []Photo {
	photos := make([]Photo, len(ids))
	for i, id := range ids {
		photos[i] = Photo{ID: id}
	}
	return photos
}
