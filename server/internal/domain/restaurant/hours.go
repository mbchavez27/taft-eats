package restaurant

import (
	"fmt"
	"regexp"

	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
)

// DayHours has 24-hour times, such as "08:00". Closing at or before opening means the next day.
type DayHours struct{ Opens, Closes string }

// Week goes from Monday to Sunday, with nil for a day it stays closed.
type Week [7]*DayHours

// DayFields is what someone filled in for one day.
type DayFields struct {
	IsOpen        bool
	Opens, Closes string
}

// HoursFields is what someone filled in, before any checks.
type HoursFields struct {
	// Every open day has the same times, which are Opens and Closes. Otherwise each day has its own.
	IsSame        bool
	Opens, Closes string
	Days          [7]DayFields
}

// ReadHours gives the week, and what is wrong by box: "days", "opens", or "byDay.2.opens" for Wednesday.
func ReadHours(fields HoursFields) (Week, typed.Mistakes) {
	var week Week
	mistakes := typed.Mistakes{}
	if fields.IsSame {
		checkTimes(mistakes, "", fields.Opens, fields.Closes)
	}
	isEverOpen := false
	for i, day := range fields.Days {
		if !day.IsOpen {
			continue
		}
		isEverOpen = true
		if fields.IsSame {
			week[i] = &DayHours{Opens: fields.Opens, Closes: fields.Closes}
			continue
		}
		week[i] = &DayHours{Opens: day.Opens, Closes: day.Closes}
		checkTimes(mistakes, fmt.Sprintf("byDay.%d.", i), day.Opens, day.Closes)
	}
	if !isEverOpen {
		mistakes.Add("days", "Choose at least one day.")
	}
	return week, mistakes
}

var clockTime = regexp.MustCompile(`^([01][0-9]|2[0-3]):[0-5][0-9]$`)

func checkTimes(mistakes typed.Mistakes, box, opens, closes string) {
	if !clockTime.MatchString(opens) {
		mistakes.Add(box+"opens", "Enter when it opens.")
	}
	if !clockTime.MatchString(closes) {
		mistakes.Add(box+"closes", "Enter when it closes.")
	}
}
