package app

import "testing"

func TestStarCounts(t *testing.T) {
	var counts StarCounts
	if _, ok := counts.Average(); ok {
		t.Error("a place without reviews has no average")
	}
	counts.Add(5, 2)
	counts.Add(1, 1)
	counts.Add(4, 1)
	if want := (StarCounts{2, 1, 0, 0, 1}); counts != want {
		t.Errorf("got %v, want %v", counts, want)
	}
	if average, ok := counts.Average(); !ok || average != 3.75 || counts.Total() != 4 {
		t.Errorf("got %v of %d reviews", average, counts.Total())
	}
}
