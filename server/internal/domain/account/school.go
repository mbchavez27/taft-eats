// Package account has the rules about people and their accounts.
package account

import (
	"regexp"
	"strings"
)

// Schools on or near Taft, whose badge has their own name.
var knownSchools = []struct{ domain, badge string }{
	{"dlsu.edu.ph", "DLSU"},
	{"benilde.edu.ph", "Benilde"},
	{"ssc.edu.ph", "St. Scholastica's"},
	{"arellano.edu.ph", "Arellano"},
	{"pcu.edu.ph", "PCU"},
	{"pwu.edu.ph", "PWU"},
	{"spumanila.edu.ph", "St. Paul"},
	{"eac.edu.ph", "EAC"},
	{"adamson.edu.ph", "Adamson"},
	{"pnu.edu.ph", "PNU"},
	{"tup.edu.ph", "TUP"},
	{"santaisabel.edu.ph", "Santa Isabel"},
	{"upm.edu.ph", "UP Manila"},
	// Shared by every UP campus, so it can't tell who is from Manila.
	{"up.edu.ph", "UP"},
}

// Such as mit.edu or ust.edu.ph, but not edu.ph alone or edu.ph.example.com.
var anySchool = regexp.MustCompile(`[^.]\.edu(\.[a-z]{2})?$`)

// SchoolBadge is what the badge of a school email says, or empty for other emails. Only for confirmed emails.
func SchoolBadge(email string) string {
	domain := strings.ToLower(email[strings.LastIndex(email, "@")+1:])
	for _, school := range knownSchools {
		if domain == school.domain || strings.HasSuffix(domain, "."+school.domain) {
			return school.badge
		}
	}
	if anySchool.MatchString(domain) {
		return "Student"
	}
	return ""
}
