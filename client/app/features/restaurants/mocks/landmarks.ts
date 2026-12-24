import type { Landmark } from "../domain/landmark.domain";

/** Names people around Taft know, at rough spots. Replace with API data once the backend exists. */
export const sampleLandmarks: readonly Landmark[] = [
  {
    id: "university-mall",
    name: "UMall",
    fullName: "UMall, University Mall",
    kind: "building",
    location: { latitude: 14.5645, longitude: 120.994 },
  },
  {
    id: "sm-green",
    name: "SM Green",
    fullName: "SM Green Taft",
    kind: "building",
    location: { latitude: 14.5678, longitude: 120.9934 },
  },
  {
    id: "agno",
    name: "Agno",
    fullName: "Agno Food Court",
    kind: "building",
    location: { latitude: 14.5676, longitude: 120.991 },
  },
  {
    id: "egi-taft",
    name: "EGI Taft",
    fullName: "EGI Taft Tower",
    kind: "building",
    location: { latitude: 14.5602, longitude: 120.9948 },
  },
  {
    id: "one-archers",
    name: "One Archers'",
    fullName: "One Archers' Place",
    kind: "building",
    location: { latitude: 14.563, longitude: 120.9938 },
  },
  {
    id: "dlsu",
    name: "DLSU",
    fullName: "DLSU, De La Salle University",
    kind: "school",
    isCampus: true,
    location: { latitude: 14.5648, longitude: 120.9932 },
  },
  {
    id: "benilde",
    name: "Benilde",
    fullName: "College of Saint Benilde",
    kind: "school",
    location: { latitude: 14.5634, longitude: 120.9952 },
  },
  {
    id: "st-scholastica",
    name: "St. Scholastica's",
    fullName: "St. Scholastica's College",
    kind: "school",
    location: { latitude: 14.5605, longitude: 120.9962 },
  },
];
