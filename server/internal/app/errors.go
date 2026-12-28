package app

import "errors"

// ErrNotFound means that there is no such place or person.
var ErrNotFound = errors.New("not found")
