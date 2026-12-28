package picture

import (
	"bytes"
	"encoding/binary"
	"iter"
)

// Photos carry notes beside the picture. We only read how the phone was held and what its colors mean.

var (
	jpegStart    = []byte{0xFF, 0xD8}
	pngStart     = []byte("\x89PNG\r\n\x1a\n")
	exifStart    = []byte("Exif\x00\x00")
	profileStart = []byte("ICC_PROFILE\x00\x01\x01")
)

const (
	exifSegment    = 0xE1
	profileSegment = 0xE2
	upright        = 1
	orientationTag = 0x0112
	// A number of two bytes.
	shortKind = 3
)

// uprightOf says how to turn a photo, from 1 (already upright) to 8.
func uprightOf(file []byte) int {
	switch {
	case bytes.HasPrefix(file, jpegStart):
		for _, content := range segments(file) {
			if block, ok := bytes.CutPrefix(content, exifStart); ok {
				return orientationIn(block)
			}
		}
	case bytes.HasPrefix(file, pngStart):
		// Length, name, content and a checksum of 4 bytes.
		for rest := file[len(pngStart):]; len(rest) >= 8; {
			length := uint64(binary.BigEndian.Uint32(rest))
			if length+12 > uint64(len(rest)) {
				break
			}
			if string(rest[4:8]) == "eXIf" {
				return orientationIn(rest[8 : 8+length])
			}
			rest = rest[length+12:]
		}
	case len(file) >= 12 && string(file[:4]) == "RIFF" && string(file[8:12]) == "WEBP":
		// Name, length and content, which always ends on an even byte.
		for rest := file[12:]; len(rest) >= 8; {
			length := uint64(binary.LittleEndian.Uint32(rest[4:]))
			if length+8 > uint64(len(rest)) {
				break
			}
			if string(rest[:4]) == "EXIF" {
				return orientationIn(bytes.TrimPrefix(rest[8:8+length], exifStart))
			}
			rest = rest[min(length+8+length%2, uint64(len(rest))):]
		}
	}
	return upright
}

// colorsOf gives the whole part of a JPEG that says what its colors mean, to put in the new one. Without it, photos
// from newer phones look dull. Only for the usual colors, because we save no others.
func colorsOf(file []byte) []byte {
	if !bytes.HasPrefix(file, jpegStart) {
		return nil
	}
	for whole, content := range segments(file) {
		profile, ok := bytes.CutPrefix(content, profileStart)
		if ok && len(profile) >= 20 && string(profile[16:20]) == "RGB " {
			return whole
		}
	}
	return nil
}

// segments gives the notes of a JPEG, whole and only what is inside, until the picture starts.
func segments(file []byte) iter.Seq2[[]byte, []byte] {
	return func(yield func(whole, content []byte) bool) {
		rest := file[len(jpegStart):]
		for len(rest) >= 4 && rest[0] == 0xFF && (rest[1] == 0xFE || rest[1] >= 0xE0 && rest[1] <= 0xEF) {
			// The length counts itself, but not the two bytes before it.
			end := 2 + int(binary.BigEndian.Uint16(rest[2:]))
			if end < 4 || end > len(rest) {
				return
			}
			if (rest[1] == exifSegment || rest[1] == profileSegment) && !yield(rest[:end], rest[4:end]) {
				return
			}
			rest = rest[end:]
		}
	}
}

func orientationIn(block []byte) int {
	if len(block) < 8 {
		return upright
	}
	var order binary.ByteOrder
	switch string(block[:4]) {
	case "II*\x00":
		order = binary.LittleEndian
	case "MM\x00*":
		order = binary.BigEndian
	default:
		return upright
	}
	start := uint64(order.Uint32(block[4:]))
	if start+2 > uint64(len(block)) {
		return upright
	}
	count := int(order.Uint16(block[start:]))
	entries := block[start+2:]
	for i := 0; i < count && len(entries) >= (i+1)*12; i++ {
		entry := entries[i*12:]
		if order.Uint16(entry) != orientationTag || order.Uint16(entry[2:]) != shortKind {
			continue
		}
		if value := int(order.Uint16(entry[8:])); value >= 1 && value <= 8 {
			return value
		}
		return upright
	}
	return upright
}
