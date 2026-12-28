package httpapi

import "github.com/mbchavez27/taft-eats/server/internal/app"

// The shapes the client reads. They match its own types.

type healthBody struct {
	Status string `json:"status"`
}

type errorBody struct {
	Error string `json:"error"`
}

type locationBody struct {
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
}

type landmarkBody struct {
	ID       string       `json:"id"`
	Name     string       `json:"name"`
	FullName string       `json:"fullName"`
	Kind     string       `json:"kind"`
	IsCampus bool         `json:"isCampus,omitempty"`
	Location locationBody `json:"location"`
}

func landmarkBodies(landmarks []app.Landmark) []landmarkBody {
	bodies := make([]landmarkBody, len(landmarks))
	for i, landmark := range landmarks {
		bodies[i] = landmarkBody{
			ID:       landmark.ID,
			Name:     landmark.Name,
			FullName: landmark.FullName,
			Kind:     landmark.Kind,
			IsCampus: landmark.IsCampus,
			Location: locationBody{Latitude: landmark.Latitude, Longitude: landmark.Longitude},
		}
	}
	return bodies
}
