package app

import (
	"sync"
	"time"
)

// How much one person or address may do, so nobody can guess passwords or make endless accounts. The ones for an
// address are high, because a whole campus can share one.
var (
	// For one email from one address, so a stranger who guesses wrong doesn't lock out the real person elsewhere.
	signInsPerPair = allowance{times: 15, within: 15 * time.Minute}
	// For one email from everywhere, against someone who guesses from many addresses.
	signInsPerEmail    = allowance{times: 300, within: time.Hour}
	signInsPerVisitor  = allowance{times: 150, within: time.Hour}
	accountsPerVisitor = allowance{times: 50, within: time.Hour}
)

type allowance struct {
	times  int
	within time.Duration
}

type tally struct {
	count int
	until time.Time
}

// limiter counts in memory, which is enough for one server. A restart forgets everything.
type limiter struct {
	allowance allowance
	mu        sync.Mutex
	tallies   map[string]tally
	nextSweep time.Time
}

func newLimiter(a allowance) *limiter {
	return &limiter{allowance: a, tallies: map[string]tally{}}
}

// take counts one more, and says whether it still fits.
func (l *limiter) take(key string, now time.Time) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	l.sweep(now)
	current := l.tallies[key]
	if !now.Before(current.until) {
		current = tally{until: now.Add(l.allowance.within)}
	}
	if current.count >= l.allowance.times {
		return false
	}
	current.count++
	l.tallies[key] = current
	return true
}

func (l *limiter) forget(key string) {
	l.mu.Lock()
	defer l.mu.Unlock()
	delete(l.tallies, key)
}

// sweep now and then drops what is over, or the memory would only grow.
func (l *limiter) sweep(now time.Time) {
	if now.Before(l.nextSweep) {
		return
	}
	for key, old := range l.tallies {
		if !now.Before(old.until) {
			delete(l.tallies, key)
		}
	}
	l.nextSweep = now.Add(l.allowance.within)
}
