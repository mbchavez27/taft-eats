// Package seed has made-up places, students and reviews for developing and for the browser tests.
package seed

import (
	_ "embed"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/postgres"
)

//go:embed sample.json
var sampleFile []byte

type sampleData struct {
	Restaurants []sampleRestaurant `json:"restaurants"`
	// Written for one place each.
	Reviews []sampleReview `json:"reviews"`
	// Fit any place, for 5, 4, 3, 2 and 1 stars.
	Sentences [5][]string `json:"sentences"`
	Names     []string    `json:"names"`
}

type sampleRestaurant struct {
	ID          string                                `json:"id"`
	Name        string                                `json:"name"`
	Cuisine     string                                `json:"cuisine"`
	Price       struct{ Min, Max int }                `json:"price"`
	WalkMinutes int                                   `json:"walkMinutes"`
	Location    struct{ Latitude, Longitude float64 } `json:"location"`
	Address     string                                `json:"address"`
	WhereToLook string                                `json:"whereToLook"`
	LandmarkID  string                                `json:"landmarkId"`
	Hours       [7]*app.DayHours                      `json:"hours"`
	IsClaimed   bool                                  `json:"isClaimed"`
	Tags        []string                              `json:"tags"`
	Menu        []app.MenuGroup                       `json:"menu"`
	Photos      []string                              `json:"photos"`
	MenuPhotos  []string                              `json:"menuPhotos"`
	// How many reviews the place gets with 5, 4, 3, 2 and 1 stars.
	StarCounts app.StarCounts `json:"starCounts"`
}

type sampleReview struct {
	RestaurantID string `json:"restaurantId"`
	Author       string `json:"author"`
	Stars        int    `json:"stars"`
	Text         string `json:"text"`
	Date         string `json:"date"`
}

// Load gives the same samples every time, also the same ids.
func Load() (postgres.Samples, error) {
	var data sampleData
	if err := json.Unmarshal(sampleFile, &data); err != nil {
		return postgres.Samples{}, fmt.Errorf("read samples: %w", err)
	}

	var samples postgres.Samples
	people := map[string]bool{}
	for _, place := range data.Restaurants {
		samples.Restaurants = append(samples.Restaurants, place.restaurant())
		reviews, err := data.reviewsOf(place)
		if err != nil {
			return postgres.Samples{}, err
		}
		for _, review := range reviews {
			if !people[review.author] {
				samples.Accounts = append(samples.Accounts, accountOf(review.author, len(people)))
				people[review.author] = true
			}
			samples.Reviews = append(samples.Reviews, review.SampleReview)
		}
	}
	return samples, nil
}

func (r sampleRestaurant) restaurant() app.Restaurant {
	return app.Restaurant{
		ID: r.ID, Name: r.Name, Cuisine: r.Cuisine, PriceMin: r.Price.Min, PriceMax: r.Price.Max,
		WalkMinutes: r.WalkMinutes, Latitude: r.Location.Latitude, Longitude: r.Location.Longitude,
		Address: r.Address, WhereToLook: r.WhereToLook, LandmarkID: r.LandmarkID,
		Hours: r.Hours, IsClaimed: r.IsClaimed, Tags: r.Tags, Menu: r.Menu, Photos: samplePhotos(r.Photos), MenuPhotos: samplePhotos(r.MenuPhotos),
	}
}

func samplePhotos(files []string) []app.Photo {
	photos := make([]app.Photo, len(files))
	for i, file := range files {
		photos[i] = app.Photo{Sample: file}
	}
	return photos
}

type signedReview struct {
	postgres.SampleReview
	author string
}

func sign(restaurantID, author, text string, stars int, writtenAt time.Time) signedReview {
	return signedReview{
		SampleReview: postgres.SampleReview{RestaurantID: restaurantID, AuthorID: idOf(author), Stars: stars, Text: text, WrittenAt: writtenAt},
		author:       author,
	}
}

// reviewsOf gives the reviews written for a place, and older ones that bring it up to its star counts.
func (d sampleData) reviewsOf(place sampleRestaurant) ([]signedReview, error) {
	var reviews []signedReview
	missing := place.StarCounts
	var oldest time.Time
	for _, written := range d.Reviews {
		if written.RestaurantID != place.ID {
			continue
		}
		day, err := time.Parse(time.DateOnly, written.Date)
		if err != nil {
			return nil, fmt.Errorf("read the date of a review of %s: %w", place.ID, err)
		}
		if oldest.IsZero() || day.Before(oldest) {
			oldest = day
		}
		missing.Add(written.Stars, -1)
		reviews = append(reviews, sign(place.ID, written.Author, written.Text, written.Stars, day))
	}

	total := missing.Total()
	names := d.manyNames(total)
	index := 0
	for i, count := range missing {
		for n := range count {
			// Jumps around, so the numbers of stars get mixed.
			daysBefore := ((index*37)%total + 1) * 2
			writtenAt := oldest.AddDate(0, 0, -daysBefore).Add(-time.Duration(index) * time.Second)
			reviews = append(reviews, sign(place.ID, names[index], d.Sentences[i][n%len(d.Sentences[i])], 5-i, writtenAt))
			index++
		}
	}
	return reviews, nil
}

// manyNames gives different names, because everyone reviews a place once. After the given ones, "Aira P." becomes "Aira A.".
func (d sampleData) manyNames(count int) []string {
	names := append([]string{}, d.Names...)
	used := map[string]bool{}
	for _, name := range names {
		used[name] = true
	}
	// These already wrote something of their own.
	for _, review := range d.Reviews {
		used[review.Author] = true
	}
	for letter := 'A'; letter <= 'Z' && len(names) < count; letter++ {
		for _, name := range d.Names {
			first, _, _ := strings.Cut(name, " ")
			if other := fmt.Sprintf("%s %c.", first, letter); !used[other] {
				names = append(names, other)
			}
		}
	}
	return names
}

var (
	// Addresses that nobody can have.
	emailHosts = []string{"sample.dlsu.edu.ph", "sample.benilde.edu.ph", "sample.ssc.edu.ph", "example.com"}
	bios       = []string{"Always looking for a good silog", "Will walk 15 minutes for good noodles", "", "Budget meals only until the next allowance"}
)

func accountOf(name string, number int) postgres.SampleAccount {
	mailbox := strings.ReplaceAll(strings.ToLower(strings.TrimSuffix(name, ".")), " ", "-")
	return postgres.SampleAccount{
		ID:    idOf(name),
		Name:  name,
		Email: mailbox + "@" + emailHosts[number%len(emailHosts)],
		Bio:   bios[number/len(emailHosts)%len(bios)],
	}
}

// idOf is always the same for the same name, so tests can open someone's page.
func idOf(name string) uuid.UUID {
	return uuid.NewSHA1(uuid.NameSpaceURL, []byte("taft-eats-sample/"+name))
}
