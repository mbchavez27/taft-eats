// Package photo has the rules for photos that people add.
package photo

// Problem is why a file can't be used, in words for people.
type Problem string

func (p Problem) Error() string { return string(p) }

// What can be wrong with a file.
const (
	NotAPhoto Problem = "Only JPEG, PNG and WebP photos work."
	TooHeavy  Problem = "A photo can be up to 10 MB."
	TooSmall  Problem = "Use a photo of at least 300 pixels on each side."
	TooLarge  Problem = "This photo has too many pixels. Use a smaller one."
)

// MaxBytes is how heavy a file can be.
const MaxBytes = 10 << 20

const (
	// Smaller than this, nobody can see the food or read the menu.
	minSide = 300
	// As much as the best phones have. A tiny file can claim to be enormous, and opening it would take all memory.
	maxPixels = 50_000_000
)

// Check only needs the measures of a photo, so it comes before opening it.
func Check(width, height int) error {
	if min(width, height) < minSide {
		return TooSmall
	}
	if int64(width)*int64(height) > maxPixels {
		return TooLarge
	}
	return nil
}

// Size is one of the versions we keep of every photo.
type Size struct {
	Name string
	// In pixels. Never wider than what people gave us.
	Width int
}

// Sizes goes from the largest to the smallest, so each can be made from the one before.
func Sizes() []Size {
	return []Size{{"large", 2560}, {"medium", 1280}, {"small", 640}}
}

// IsSize says whether we keep a version with this name.
func IsSize(name string) bool {
	for _, size := range Sizes() {
		if size.Name == name {
			return true
		}
	}
	return false
}
