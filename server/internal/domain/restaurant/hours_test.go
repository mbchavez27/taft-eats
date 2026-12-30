package restaurant

import (
	"maps"
	"reflect"
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/domain/typed"
)

func everyDay(opens, closes string) HoursFields {
	fields := HoursFields{IsSame: true, Opens: opens, Closes: closes}
	for i := range fields.Days {
		fields.Days[i].IsOpen = true
	}
	return fields
}

func TestReadHours(t *testing.T) {
	day, late := DayHours{"08:00", "21:00"}, DayHours{"17:00", "02:00"}
	same := everyDay("08:00", "21:00")
	same.Days[6].IsOpen = false
	apart := HoursFields{}
	for i := range apart.Days {
		apart.Days[i] = DayFields{IsOpen: i != 6, Opens: "08:00", Closes: "21:00"}
	}
	apart.Days[5].Opens, apart.Days[5].Closes = late.Opens, late.Closes
	for name, test := range map[string]struct {
		fields HoursFields
		want   Week
	}{
		"the same times on every open day": {same, Week{&day, &day, &day, &day, &day, &day, nil}},
		"other times on each day":          {apart, Week{&day, &day, &day, &day, &day, &late, nil}},
	} {
		t.Run(name, func(t *testing.T) {
			if got, mistakes := ReadHours(test.fields); !reflect.DeepEqual(got, test.want) || len(mistakes) > 0 {
				t.Errorf("got %v, %v", got, mistakes)
			}
		})
	}

	wrongDay := apart
	wrongDay.Days[2].Opens, wrongDay.Days[2].Closes = "", ""
	wrongDay.Days[6].Opens = "late"
	refused := map[string]struct {
		fields HoursFields
		want   typed.Mistakes
	}{
		"nothing filled in":       {HoursFields{IsSame: true}, typed.Mistakes{"days": "Choose at least one day.", "opens": "Enter when it opens.", "closes": "Enter when it closes."}},
		"one day, but not closed": {wrongDay, typed.Mistakes{"byDay.2.opens": "Enter when it opens.", "byDay.2.closes": "Enter when it closes."}},
	}
	for _, closes := range []string{"9 PM", "24:00", "21:60", "21:00\n"} {
		refused[closes] = struct {
			fields HoursFields
			want   typed.Mistakes
		}{everyDay("08:00", closes), typed.Mistakes{"closes": "Enter when it closes."}}
	}
	for name, test := range refused {
		t.Run(name, func(t *testing.T) {
			if _, got := ReadHours(test.fields); !maps.Equal(got, test.want) {
				t.Errorf("got %v, want %v", got, test.want)
			}
		})
	}
}
