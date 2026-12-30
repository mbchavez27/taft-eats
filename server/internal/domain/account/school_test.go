package account

import "testing"

// The same cases as school.domain.test.ts in the client.
func TestSchoolBadge(t *testing.T) {
	tests := map[string]string{
		"kai@dlsu.edu.ph":             "DLSU",
		"Kai@DLSU.EDU.PH":             "DLSU",
		"ana@benilde.edu.ph":          "Benilde",
		"ana@students.benilde.edu.ph": "Benilde",
		"ana@ssc.edu.ph":              "St. Scholastica's",
		"ana@up.edu.ph":               "UP",
		"ana@post.upm.edu.ph":         "UP Manila",
		"ana@ust.edu.ph":              "Student",
		"ana@mit.edu":                 "Student",
		"ana@notdlsu.edu.ph":          "Student",
		"ana@gmail.com":               "",
		"dlsu.edu.ph@gmail.com":       "",
		"ana@dlsu.edu.ph.example.com": "",
		"ana@fakedu.ph":               "",
		"ana@edu.ph":                  "",
	}
	for email, want := range tests {
		t.Run(email, func(t *testing.T) {
			if got := SchoolBadge(email); got != want {
				t.Errorf("got %q, want %q", got, want)
			}
		})
	}
}
