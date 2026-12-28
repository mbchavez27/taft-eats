import { metersBetween } from "./distance.domain";
import { readHours, type HoursFields, type HoursMistakes } from "./new-hours.domain";
import { isAroundTaft, minutesBetween, type Landmark } from "./landmark.domain";
import { addToMenu, readNewItem, type NewItemMistakes } from "./menu-item.domain";
import { readPickedPhotos, type PickedPhoto } from "./new-photo.domain";
import { formatPeso, type Location, type MenuGroup, type SavedRestaurant } from "./restaurant.domain";
import { findNonsense } from "./real-answer.domain";
import { isSameName, readPrice, tidy, wrongPrice } from "./typed-text";

/** What someone chooses for a place on the street. */
export const noBuilding = "none";

/** What someone typed and picked, before any checks. */
export type NewRestaurantFields = Readonly<{
  name: string;
  cuisine: string;
  photos: readonly PickedPhoto[];
  menuPhotos: readonly PickedPhoto[];
  dishes: readonly Readonly<{ name: string; type: string; price: string }>[];
  cheapest: string;
  priciest: string;
  hours: HoursFields;
  /** One we know, or `noBuilding`. */
  buildingId: string;
  /** The only one that can stay empty. */
  whereToLook: string;
  /** The exact door. */
  pin?: Location;
}>;

/** A place, with who added it. */
export type AddedRestaurant = Readonly<{ restaurant: SavedRestaurant; addedBy: string }>;

/** What to fix, in words, by box. */
export type NewRestaurantMistakes = Readonly<
  Partial<Record<"name" | "cuisine" | "photos" | "menuPhotos" | "cheapest" | "priciest" | "pin" | "buildingId" | "whereToLook", string>> & {
    /** By row, with nothing for the ones that are right. */
    dishes?: readonly (NewItemMistakes | undefined)[];
    hours?: HoursMistakes;
  }
>;

export type NewRestaurantResult =
  | Readonly<{ ok: true; restaurant: SavedRestaurant }>
  | Readonly<{ ok: false; mistakes: NewRestaurantMistakes }>;

type Around = Readonly<{ restaurants: readonly SavedRestaurant[]; landmarks: readonly Landmark[] }>;

/** Two doors closer than this, with one name, are the same place. */
const sameSpotMeters = 100;
/** Farther than this, the pin can't be inside the building. */
const insideMeters = 300;

export function readNewRestaurant(fields: NewRestaurantFields, { restaurants, landmarks }: Around): NewRestaurantResult {
  const name = tidy(fields.name);
  const typedCuisine = tidy(fields.cuisine);
  const whereToLook = tidy(fields.whereToLook);
  const min = readPrice(fields.cheapest);
  const max = readPrice(fields.priciest);
  const week = readHours(fields.hours);
  const building = landmarks.find(({ id, kind }) => kind === "building" && id === fields.buildingId);
  const { pin } = fields;
  const { photos, mistake: photosMistake } = readPickedPhotos(fields.photos, "Add at least one photo.");
  const { photos: menuPhotos, mistake: menuPhotosMistake } = readPickedPhotos(fields.menuPhotos, "Add at least one picture of the menu.");
  const [firstMenuPhoto, ...otherMenuPhotos] = menuPhotos;
  const pinMistake = findPinMistake(pin, building, landmarks);
  const { menu, mistakes: dishMistakes } = readDishes(fields.dishes);
  const nameMistake = name === "" ? "Enter the name of the place." : findNonsense(name);
  const cuisineMistake = typedCuisine === "" ? "Choose a kind of food, or name another one." : findNonsense(typedCuisine);
  const lookMistake = whereToLook === "" ? undefined : findNonsense(whereToLook);
  const hasChosenBuilding = building !== undefined || fields.buildingId === noBuilding;
  const twin = restaurants.find(
    (place) =>
      isSameName(place.name, name) &&
      ((building && place.landmarkId === building.id) || (pin && metersBetween(place.location, pin) <= sameSpotMeters)),
  );
  const isUpsideDown = min !== undefined && max !== undefined && max < min;

  if (
    nameMistake ||
    twin ||
    cuisineMistake ||
    photosMistake ||
    menuPhotosMistake ||
    !firstMenuPhoto ||
    dishMistakes ||
    min === undefined ||
    max === undefined ||
    isUpsideDown ||
    !week.ok ||
    !pin ||
    pinMistake ||
    !hasChosenBuilding ||
    lookMistake
  ) {
    return {
      ok: false,
      mistakes: {
        ...(nameMistake && { name: nameMistake }),
        ...(twin && { name: `${twin.name} is already here.` }),
        ...(cuisineMistake && { cuisine: cuisineMistake }),
        ...(photosMistake && { photos: photosMistake }),
        ...(menuPhotosMistake && { menuPhotos: menuPhotosMistake }),
        ...(dishMistakes && { dishes: dishMistakes }),
        ...(min === undefined && { cheapest: wrongPrice }),
        ...(max === undefined && { priciest: wrongPrice }),
        ...(isUpsideDown && { priciest: `Enter ${formatPeso(min)} or more.` }),
        ...(!week.ok && { hours: week.mistakes }),
        ...(pinMistake && { pin: pinMistake }),
        ...(!hasChosenBuilding && { buildingId: "Choose a building, or that it isn't in one." }),
        ...(lookMistake && { whereToLook: lookMistake }),
      },
    };
  }

  const campus = landmarks.find(({ isCampus }) => isCampus);
  return {
    ok: true,
    restaurant: {
      id: freeId(name, restaurants),
      name,
      cuisine: restaurants.find((place) => isSameName(place.cuisine, typedCuisine))?.cuisine ?? typedCuisine,
      price: { min, max },
      walkMinutes: minutesBetween(campus?.location ?? pin, pin),
      location: pin,
      ...(whereToLook && { whereToLook }),
      ...(building && { landmarkId: building.id }),
      hours: week.hours,
      isClaimed: false,
      tags: [],
      menu,
      menuPhotos: [firstMenuPhoto, ...otherMenuPhotos],
      photos,
    },
  };
}

function findPinMistake(pin: Location | undefined, building: Landmark | undefined, landmarks: readonly Landmark[]): string | undefined {
  if (!pin) return "Use your location, or move the map until the pin is on the door.";
  if (!isAroundTaft(pin, landmarks)) return "This is too far from Taft. Move the pin closer.";
  if (building && metersBetween(building.location, pin) > insideMeters) return `The pin is too far from ${building.name}.`;
  return undefined;
}

/** Skips empty rows, but wants at least one dish. */
function readDishes(rows: NewRestaurantFields["dishes"]): Readonly<{ menu: readonly MenuGroup[]; mistakes?: readonly (NewItemMistakes | undefined)[] }> {
  let menu: readonly MenuGroup[] = [];
  const mistakes = rows.map(({ name, type, price }) => {
    if (tidy(name) === "" && tidy(price) === "") return undefined;
    const result = readNewItem({ name, price, groupName: type, description: "" }, menu);
    if (!result.ok) return result.mistakes;
    menu = addToMenu(menu, result.groupName, result.item);
    return undefined;
  });
  if (mistakes.some((mistake) => mistake)) return { menu, mistakes };
  if (menu.length > 0) return { menu };
  const missing = { name: "Add at least one dish.", price: wrongPrice };
  return { menu, mistakes: [rows[0]?.type ? missing : { ...missing, groupName: "Choose a food type." }] };
}

/** "Kuya's Grill" becomes "kuyas-grill", or "kuyas-grill-2" when that is taken. */
function freeId(name: string, restaurants: readonly SavedRestaurant[]): string {
  const words = name
    .normalize("NFD")
    .replace(/[\p{M}'’]/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const base = words || "place";
  const taken = new Set(restaurants.map(({ id }) => id));
  let id = base;
  for (let number = 2; taken.has(id); number++) id = `${base}-${number}`;
  return id;
}
