package picture

import (
	"bytes"
	"encoding/binary"
	"errors"
	"fmt"
	"hash/crc32"
	"image"
	"image/color"
	"image/jpeg"
	"image/png"
	"os"
	"testing"

	"github.com/mbchavez27/taft-eats/server/internal/domain/photo"
)

var red, blue = color.RGBA{R: 255, A: 255}, color.RGBA{B: 255, A: 255}

// quarters is red, green, blue and white, in reading order.
func quarters(width, height int) *image.RGBA {
	colors := [2][2]color.RGBA{{red, {G: 255, A: 255}}, {blue, {R: 255, G: 255, B: 255, A: 255}}}
	picture := image.NewRGBA(image.Rect(0, 0, width, height))
	for y := range height {
		for x := range width {
			picture.Set(x, y, colors[y*2/height][x*2/width])
		}
	}
	return picture
}

// halves is red on the left and blue on the right.
func halves(width, height int) *image.RGBA {
	picture := image.NewRGBA(image.Rect(0, 0, width, height))
	for y := range height {
		for x := range width {
			if x < width/2 {
				picture.Set(x, y, red)
			} else {
				picture.Set(x, y, blue)
			}
		}
	}
	return picture
}

func asJPEG(t *testing.T, picture image.Image) []byte {
	t.Helper()
	var file bytes.Buffer
	if err := jpeg.Encode(&file, picture, nil); err != nil {
		t.Fatal(err)
	}
	return file.Bytes()
}

func asPNG(t *testing.T, picture image.Image) []byte {
	t.Helper()
	var file bytes.Buffer
	if err := png.Encode(&file, picture); err != nil {
		t.Fatal(err)
	}
	return file.Bytes()
}

type byteOrder interface {
	binary.ByteOrder
	binary.AppendByteOrder
}

// exif is what a phone writes in a photo: how it was held, and here also a secret in place of where it was.
func exif(order byteOrder, orientation uint16) []byte {
	mark := "II*\x00"
	if order == binary.BigEndian {
		mark = "MM\x00*"
	}
	block := []byte(mark)
	block = order.AppendUint32(block, 8)
	block = order.AppendUint16(block, 1)
	block = order.AppendUint16(block, 0x0112)
	block = order.AppendUint16(block, 3)
	block = order.AppendUint32(block, 1)
	block = order.AppendUint16(block, orientation)
	block = append(block, 0, 0, 0, 0, 0, 0)
	return append(block, "SECRET PLACE"...)
}

func segment(marker byte, content []byte) []byte {
	return append(binary.BigEndian.AppendUint16([]byte{0xFF, marker}, uint16(len(content)+2)), content...)
}

// withSegments puts them right after the start of a JPEG.
func withSegments(file []byte, segments ...[]byte) []byte {
	return append(append([]byte{0xFF, 0xD8}, bytes.Join(segments, nil)...), file[2:]...)
}

func cut(t *testing.T, file []byte) map[string]image.Image {
	t.Helper()
	files, err := NewCutter().Cut(t.Context(), file)
	if err != nil {
		t.Fatal(err)
	}
	pictures := map[string]image.Image{}
	for name, content := range files {
		picture, format, err := image.Decode(bytes.NewReader(content))
		if err != nil || format != "jpeg" {
			t.Fatalf("%s is %q: %v", name, format, err)
		}
		pictures[name] = picture
	}
	return pictures
}

// nameOf gives the first letter of red, green, blue or white, and a question mark for anything else.
func nameOf(c color.Color) string {
	r, g, b, _ := c.RGBA()
	switch [3]bool{r > 0xA000, g > 0xA000, b > 0xA000} {
	case [3]bool{true, false, false}:
		return "R"
	case [3]bool{false, true, false}:
		return "G"
	case [3]bool{false, false, true}:
		return "B"
	case [3]bool{true, true, true}:
		return "W"
	}
	return "?"
}

func TestCutMakesEverySize(t *testing.T) {
	t.Parallel()
	tests := map[string]struct {
		width, height int
		want          map[string]image.Point
	}{
		"a large one":                   {3000, 1500, map[string]image.Point{"large": {X: 2560, Y: 1280}, "medium": {X: 1280, Y: 640}, "small": {X: 640, Y: 320}}},
		"a small one is never blown up": {800, 400, map[string]image.Point{"large": {X: 800, Y: 400}, "medium": {X: 800, Y: 400}, "small": {X: 640, Y: 320}}},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			t.Parallel()
			pictures := cut(t, asJPEG(t, halves(test.width, test.height)))
			if len(pictures) != len(test.want) {
				t.Fatalf("got %d sizes", len(pictures))
			}
			for size, want := range test.want {
				if got := pictures[size].Bounds().Size(); got != want {
					t.Errorf("%s: got %v, want %v", size, got, want)
				}
			}
		})
	}
}

func TestCutTurnsPhotosUpright(t *testing.T) {
	t.Parallel()
	// The corners in reading order: red, green, blue and white in the file, and where each ends up.
	corners := map[uint16]string{1: "RGBW", 2: "GRWB", 3: "WBGR", 4: "BWRG", 5: "RBGW", 6: "BRWG", 7: "WGBR", 8: "GWRB", 0: "RGBW", 9: "RGBW"}
	plain := asJPEG(t, quarters(600, 400))
	for orientation, want := range corners {
		for _, order := range []byteOrder{binary.LittleEndian, binary.BigEndian} {
			t.Run(fmt.Sprint(orientation, order), func(t *testing.T) {
				t.Parallel()
				got := cut(t, withSegments(plain, segment(0xE1, append([]byte("Exif\x00\x00"), exif(order, orientation)...))))["small"]
				width, height := got.Bounds().Dx(), got.Bounds().Dy()
				if isTurned := orientation >= 5 && orientation <= 8; isTurned != (height > width) {
					t.Errorf("got %dx%d", width, height)
				}
				seen := ""
				for _, at := range []image.Point{{X: 20, Y: 20}, {X: width - 20, Y: 20}, {X: 20, Y: height - 20}, {X: width - 20, Y: height - 20}} {
					seen += nameOf(got.At(at.X, at.Y))
				}
				if seen != want {
					t.Errorf("got %s, want %s", seen, want)
				}
			})
		}
	}
}

func TestCutTurnsPNG(t *testing.T) {
	t.Parallel()
	file := asPNG(t, halves(600, 400))
	block := exif(binary.BigEndian, 6)
	chunk := append(binary.BigEndian.AppendUint32(nil, uint32(len(block))), "eXIf"...)
	chunk = append(append(chunk, block...), 0, 0, 0, 0)
	const afterHeader = 8 + 25
	turned := append(append(append([]byte{}, file[:afterHeader]...), chunk...), file[afterHeader:]...)
	if got := uprightOf(turned); got != 6 {
		t.Errorf("got %d", got)
	}
}

func TestCutTakesWebP(t *testing.T) {
	t.Parallel()
	file, err := os.ReadFile("../../../client/public/sample-restaurant-1280.webp")
	if err != nil {
		t.Fatal(err)
	}
	if got := cut(t, file)["large"].Bounds().Dx(); got != 1280 {
		t.Errorf("got %d wide", got)
	}
	block := exif(binary.LittleEndian, 8)
	chunk := append(binary.LittleEndian.AppendUint32([]byte("EXIF"), uint32(len(block))), block...)
	if got := uprightOf(append(file, chunk...)); got != 8 {
		t.Errorf("turned %d", got)
	}
}

func TestCutForgetsWhereItWasTaken(t *testing.T) {
	t.Parallel()
	secret := []byte("SECRET PLACE")
	file := withSegments(asJPEG(t, halves(600, 400)),
		segment(0xE1, append([]byte("Exif\x00\x00"), exif(binary.LittleEndian, 1)...)),
		segment(0xE1, append([]byte("http://ns.adobe.com/xap/1.0/\x00"), secret...)),
		segment(0xFE, secret))
	files, err := NewCutter().Cut(t.Context(), file)
	if err != nil {
		t.Fatal(err)
	}
	for name, content := range files {
		if bytes.Contains(content, secret) {
			t.Errorf("%s still says it", name)
		}
	}
}

func TestCutKeepsTheColorsOfPhones(t *testing.T) {
	t.Parallel()
	colors := func(space string) []byte {
		profile := make([]byte, 200)
		copy(profile[16:], space)
		return segment(0xE2, append([]byte("ICC_PROFILE\x00\x01\x01"), profile...))
	}
	for space, want := range map[string]bool{"RGB ": true, "CMYK": false} {
		files, err := NewCutter().Cut(t.Context(), withSegments(asJPEG(t, halves(600, 400)), colors(space)))
		if err != nil {
			t.Fatal(err)
		}
		if got := bytes.Contains(files["small"], colors(space)); got != want {
			t.Errorf("%s: got %v", space, got)
		}
		if _, err := jpeg.Decode(bytes.NewReader(files["small"])); err != nil {
			t.Errorf("%s: %v", space, err)
		}
	}
}

func TestCutPutsWhiteBehindSeeThroughPictures(t *testing.T) {
	t.Parallel()
	got := cut(t, asPNG(t, image.NewNRGBA(image.Rect(0, 0, 400, 400))))["small"].At(200, 200)
	if r, g, b, _ := got.RGBA(); min(r, g, b) < 0xF000 {
		t.Errorf("got %v", got)
	}
}

func TestCutRefuses(t *testing.T) {
	t.Parallel()
	good := asJPEG(t, halves(600, 400))
	// Says that it is enormous, and has nothing in it.
	bomb := asPNG(t, halves(300, 300))
	binary.BigEndian.PutUint32(bomb[16:], 60_000)
	binary.BigEndian.PutUint32(bomb[20:], 60_000)
	binary.BigEndian.PutUint32(bomb[29:], checksum(bomb[12:29]))
	tests := map[string]struct {
		file []byte
		want photo.Problem
	}{
		"nothing":           {nil, photo.NotAPhoto},
		"words":             {[]byte("not a photo"), photo.NotAPhoto},
		"a page":            {[]byte("<svg xmlns='http://www.w3.org/2000/svg'><script/></svg>"), photo.NotAPhoto},
		"a GIF":             {[]byte("GIF89a\x00\x04\x00\x04\x00\x00\x00"), photo.NotAPhoto},
		"half a photo":      {good[:len(good)/2], photo.NotAPhoto},
		"a small one":       {asJPEG(t, halves(299, 400)), photo.TooSmall},
		"an enormous claim": {bomb, photo.TooLarge},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			t.Parallel()
			var got photo.Problem
			if _, err := NewCutter().Cut(t.Context(), test.file); !errors.As(err, &got) || got != test.want {
				t.Errorf("got %v, want %v", err, test.want)
			}
		})
	}
}

// Whatever people send, it must never stop the server.
func FuzzNotes(f *testing.F) {
	small := []byte{0xFF, 0xD8}
	f.Add(append(small, segment(0xE1, append([]byte("Exif\x00\x00"), exif(binary.LittleEndian, 6)...))...))
	f.Add([]byte("\x89PNG\r\n\x1a\n\x00\x00\x00\x04eXIfMM\x00*"))
	f.Add([]byte("RIFF\x00\x00\x00\x00WEBPEXIF\xff\xff\xff\xffII*\x00"))
	f.Fuzz(func(t *testing.T, file []byte) {
		if got := uprightOf(file); got < 1 || got > 8 {
			t.Errorf("got %d", got)
		}
		colorsOf(file)
	})
}

func checksum(chunk []byte) uint32 { return crc32.ChecksumIEEE(chunk) }
