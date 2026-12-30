package httpapi

import "github.com/mbchavez27/taft-eats/server/internal/app"

// The shapes the client reads. They match its own types.

type healthBody struct {
	Status string `json:"status"`
}

type errorBody struct {
	Error string `json:"error"`
}

// By box, in words.
type mistakesBody struct {
	Mistakes map[string]string `json:"mistakes"`
}

// The start of a place that was just added, for a link to it.
type addedRestaurantBody struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

type accountBody struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Email  string `json:"email"`
	Method string `json:"method"`
	Bio    string `json:"bio,omitempty"`
	School string `json:"school,omitempty"`
}

func accountFrom(account app.Account) accountBody { return accountBody(account) }

type locationBody struct {
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
}

type landmarkBody struct {
	ID       string       `json:"id"`
	Name     string       `json:"name"`
	FullName string       `json:"fullName"`
	Kind     string       `json:"kind"`
	IsCampus bool         `json:"isCampus,omitempty"`
	Location locationBody `json:"location"`
}

func landmarkFrom(l app.Landmark) landmarkBody {
	return landmarkBody{
		ID: l.ID, Name: l.Name, FullName: l.FullName, Kind: l.Kind, IsCampus: l.IsCampus,
		Location: locationBody{Latitude: l.Latitude, Longitude: l.Longitude},
	}
}

type priceBody struct {
	Min int `json:"min"`
	Max int `json:"max"`
}

type dayBody struct {
	Opens  string `json:"opens"`
	Closes string `json:"closes"`
}

type menuItemBody struct {
	Name        string `json:"name"`
	Price       int    `json:"price"`
	Description string `json:"description,omitempty"`
}

type menuGroupBody struct {
	Name  string         `json:"name"`
	Items []menuItemBody `json:"items"`
}

type photoBody struct {
	Small  string `json:"small"`
	Medium string `json:"medium"`
	Large  string `json:"large"`
}

type ratingBody struct {
	Average     float64        `json:"average"`
	ReviewCount int            `json:"reviewCount"`
	StarCounts  app.StarCounts `json:"starCounts"`
}

type restaurantBody struct {
	ID          string          `json:"id"`
	Name        string          `json:"name"`
	Cuisine     string          `json:"cuisine"`
	Price       priceBody       `json:"price"`
	WalkMinutes int             `json:"walkMinutes"`
	Location    locationBody    `json:"location"`
	Address     string          `json:"address,omitempty"`
	WhereToLook string          `json:"whereToLook,omitempty"`
	LandmarkID  string          `json:"landmarkId,omitempty"`
	Hours       [7]*dayBody     `json:"hours"`
	IsClaimed   bool            `json:"isClaimed"`
	Tags        []string        `json:"tags"`
	Rating      *ratingBody     `json:"rating,omitempty"`
	Menu        []menuGroupBody `json:"menu,omitempty"`
	MenuPhotos  []photoBody     `json:"menuPhotos"`
	Photos      []photoBody     `json:"photos,omitempty"`
}

func restaurantFrom(r app.Restaurant) restaurantBody {
	body := restaurantBody{
		ID:          r.ID,
		Name:        r.Name,
		Cuisine:     r.Cuisine,
		Price:       priceBody{Min: r.PriceMin, Max: r.PriceMax},
		WalkMinutes: r.WalkMinutes,
		Location:    locationBody{Latitude: r.Latitude, Longitude: r.Longitude},
		Address:     r.Address,
		WhereToLook: r.WhereToLook,
		LandmarkID:  r.LandmarkID,
		IsClaimed:   r.IsClaimed,
		Tags:        append([]string{}, r.Tags...),
		Menu:        bodies(r.Menu, menuGroupFrom),
		MenuPhotos:  bodies(r.MenuPhotos, photoFrom),
		Photos:      bodies(r.Photos, photoFrom),
	}
	for i, day := range r.Hours {
		if day != nil {
			body.Hours[i] = &dayBody{Opens: day.Opens, Closes: day.Closes}
		}
	}
	if average, ok := r.Stars.Average(); ok {
		body.Rating = &ratingBody{Average: average, ReviewCount: r.Stars.Total(), StarCounts: r.Stars}
	}
	return body
}

func menuGroupFrom(group app.MenuGroup) menuGroupBody {
	return menuGroupBody{
		Name:  group.Name,
		Items: bodies(group.Items, func(item app.MenuItem) menuItemBody { return menuItemBody(item) }),
	}
}

// photoFrom gives the addresses of one photo, 640, 1280 and 2560 pixels wide.
func photoFrom(photo app.Photo) photoBody {
	if photo.ID != "" {
		start := "/photos/" + photo.ID
		return photoBody{Small: start + "/small", Medium: start + "/medium", Large: start + "/large"}
	}
	start := "/" + photo.Sample
	return photoBody{Small: start + "-640.webp", Medium: start + "-1280.webp", Large: start + "-2560.webp"}
}

type reviewBody struct {
	ID           string `json:"id"`
	RestaurantID string `json:"restaurantId"`
	AuthorID     string `json:"authorId"`
	Author       string `json:"author"`
	Stars        int    `json:"stars"`
	Text         string `json:"text"`
	Date         string `json:"date"`
}

func reviewFrom(review app.Review) reviewBody { return reviewBody(review) }

type addedDishBody struct {
	RestaurantID string       `json:"restaurantId"`
	GroupName    string       `json:"groupName"`
	Item         menuItemBody `json:"item"`
}

func addedDishFrom(dish app.AddedDish) addedDishBody {
	return addedDishBody{RestaurantID: dish.RestaurantID, GroupName: dish.Group, Item: menuItemBody(dish.Item)}
}

type postsBody struct {
	Reviews     []reviewBody    `json:"reviews"`
	Dishes      []addedDishBody `json:"dishes"`
	Restaurants []string        `json:"restaurants"`
}

func postsFrom(posts app.Posts) postsBody {
	return postsBody{Reviews: bodies(posts.Reviews, reviewFrom), Dishes: bodies(posts.Dishes, addedDishFrom), Restaurants: append([]string{}, posts.Restaurants...)}
}

type studentBody struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Bio    string `json:"bio,omitempty"`
	School string `json:"school,omitempty"`
	postsBody
}

func studentFrom(s app.Student) studentBody {
	return studentBody{ID: s.ID, Name: s.Name, Bio: s.Bio, School: s.School, postsBody: postsFrom(s.Posts)}
}

// bodies turns a whole list, and never gives null.
func bodies[From, To any](items []From, turn func(From) To) []To {
	turned := make([]To, len(items))
	for i, item := range items {
		turned[i] = turn(item)
	}
	return turned
}
