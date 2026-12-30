// Package picture turns a photo from a phone into the versions that we show.
package picture

import (
	"bytes"
	"context"
	"fmt"
	"image"
	"image/color"
	"image/jpeg"
	_ "image/png" // Lets image.Decode open it.

	"golang.org/x/image/draw"
	_ "golang.org/x/image/webp" // Lets image.Decode open it.

	"github.com/mbchavez27/taft-eats/server/internal/domain/photo"
)

// The food still looks good, at about half the weight of what a phone saves.
const quality = 82

// Cutter makes every size of a photo. Share one for the whole server.
type Cutter struct {
	// One at a time, because an open photo can take hundreds of MB of memory.
	turn chan struct{}
}

// NewCutter makes one for the whole server to share.
func NewCutter() *Cutter { return &Cutter{turn: make(chan struct{}, 1)} }

// Cut gives a new JPEG for every size, by name. Nothing else in the file comes along, such as where it was taken.
// It gives a photo.Problem for a file that can't be used.
func (c *Cutter) Cut(ctx context.Context, file []byte) (map[string][]byte, error) {
	settings, _, err := image.DecodeConfig(bytes.NewReader(file))
	if err != nil {
		return nil, photo.NotAPhoto
	}
	if err := photo.Check(settings.Width, settings.Height); err != nil {
		return nil, err
	}

	select {
	case c.turn <- struct{}{}:
		defer func() { <-c.turn }()
	case <-ctx.Done():
		return nil, ctx.Err()
	}

	current, _, err := image.Decode(bytes.NewReader(file))
	if err != nil {
		return nil, photo.NotAPhoto
	}
	orientation := uprightOf(file)
	colors := colorsOf(file)
	files := map[string][]byte{}
	for i, size := range photo.Sizes() {
		smaller := shrink(current, size.Width, i == 0 && isSideways(orientation))
		if i == 0 {
			// Turned after it became smaller, which is less work.
			smaller = turnUpright(smaller, orientation)
		}
		current = smaller
		content, err := encode(smaller, colors)
		if err != nil {
			return nil, fmt.Errorf("save the %s size: %w", size.Name, err)
		}
		files[size.Name] = content
	}
	return files, nil
}

// shrink makes a picture as wide as asked, or as tall when it still has to be turned. Always on white, for the ones people can see through.
func shrink(picture image.Image, side int, isTall bool) *image.RGBA {
	from := picture.Bounds()
	width, height := from.Dx(), from.Dy()
	current := width
	if isTall {
		current = height
	}
	if current > side {
		// Never nothing, also for a very long and thin one.
		width, height = max(1, width*side/current), max(1, height*side/current)
	}
	smaller := image.NewRGBA(image.Rect(0, 0, width, height))
	draw.Draw(smaller, smaller.Bounds(), image.NewUniform(color.White), image.Point{}, draw.Src)
	draw.CatmullRom.Scale(smaller, smaller.Bounds(), picture, from, draw.Over, nil)
	return smaller
}

func encode(picture image.Image, colors []byte) ([]byte, error) {
	var file bytes.Buffer
	if err := jpeg.Encode(&file, picture, &jpeg.Options{Quality: quality}); err != nil {
		return nil, err
	}
	const start = 2
	content := file.Bytes()
	if colors == nil {
		return content, nil
	}
	return bytes.Join([][]byte{content[:start], colors, content[start:]}, nil), nil
}

// Phones save every photo as if they were held one way, with a number from 1 to 8 for how to turn it.
func isSideways(orientation int) bool { return orientation >= 5 }

func turnUpright(picture *image.RGBA, orientation int) *image.RGBA {
	if orientation == 1 {
		return picture
	}
	width, height := picture.Rect.Dx(), picture.Rect.Dy()
	turned := image.NewRGBA(image.Rect(0, 0, width, height))
	if isSideways(orientation) {
		turned = image.NewRGBA(image.Rect(0, 0, height, width))
	}
	for y := range height {
		for x := range width {
			toX, toY := x, y
			switch orientation {
			case 2:
				toX = width - 1 - x
			case 3:
				toX, toY = width-1-x, height-1-y
			case 4:
				toY = height - 1 - y
			case 5:
				toX, toY = y, x
			case 6:
				toX, toY = height-1-y, x
			case 7:
				toX, toY = height-1-y, width-1-x
			case 8:
				toX, toY = y, width-1-x
			}
			copy(turned.Pix[turned.PixOffset(toX, toY):][:4], picture.Pix[picture.PixOffset(x, y):][:4])
		}
	}
	return turned
}
