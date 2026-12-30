import { useEffect } from "react";
import { useRevalidator } from "react-router";
import { forgetDraft, keepDraft, readDraft } from "~/lib/draft";
import { sendPhoto } from "~/lib/send-photo";
import { createTabStore, useTabValue } from "~/lib/tab-store";
import { photoOf, type PickedPhoto } from "../domain/new-photo.domain";

type SavedPhoto = Readonly<Required<Pick<PickedPhoto, "key" | "id">>>;

/** By list. Outside of the form, so photos go on being saved after it is closed. */
const picked = createTabStore<readonly PickedPhoto[]>();
/** By what is shown of it, for sending it again. */
const files = new Map<string, File>();
const nothing: readonly PickedPhoto[] = [];

export type PickedPhotos = Readonly<{
  photos: readonly PickedPhoto[];
  add: (chosen: readonly File[]) => void;
  /** Nothing after a reload, when the file itself is gone. */
  retry: (photo: PickedPhoto) => (() => void) | undefined;
  remove: (photo: PickedPhoto) => void;
  /** For one that our server doesn't have anymore. */
  reportMissing: (photo: PickedPhoto) => void;
}>;

/** The photos in one part of a form. Each is saved as soon as it is picked, and still there after a reload. The list must have the id of the person in it. */
export function usePickedPhotos(list: string): PickedPhotos {
  const photos = useTabValue(picked, list) ?? nothing;
  const { revalidate } = useRevalidator();

  useEffect(() => {
    if (picked.get(list)) return;
    const saved = readDraft<readonly SavedPhoto[]>(list) ?? [];
    if (saved.length > 0) picked.set(list, saved.map(({ key, id }) => ({ key, id, url: photoOf(id).small })));
  }, [list]);

  async function send({ key, url }: PickedPhoto, file: File) {
    const answer = await sendPhoto(file);
    change(list, (current) => current.map((photo) => (photo.key === key && photo.url === url ? { ...photo, ...outcomeOf(answer) } : photo)));
    // Then the page asks them to sign in.
    if (answer.id === undefined && answer.isSignedOut) await revalidate();
  }

  return {
    photos,
    add(chosen) {
      for (const file of chosen) {
        const photo = { key: keyOf(file), url: URL.createObjectURL(file) };
        files.set(photo.url, file);
        change(list, (current) => [...current, photo]);
        void send(photo, file);
      }
    },
    retry(photo) {
      const file = files.get(photo.url);
      if (!file) return undefined;
      return () => {
        change(list, (current) => current.map((other) => (other === photo ? { ...photo, problem: undefined } : other)));
        void send(photo, file);
      };
    },
    remove(photo) {
      letGo(photo);
      change(list, (current) => current.filter(({ key }) => key !== photo.key));
    },
    reportMissing(photo) {
      change(list, (current) => current.map((other) => (other === photo ? { ...photo, problem: "This photo couldn't be shown. Remove it, then add it again." } : other)));
    },
  };
}

/** Once they belong to a place. */
export function forgetPickedPhotos(list: string) {
  picked.get(list)?.forEach(letGo);
  picked.set(list, undefined);
  forgetDraft(list);
}

export function keyOf({ name, size, lastModified }: File): string {
  return `${name}/${size}/${lastModified}`;
}

function change(list: string, update: (current: readonly PickedPhoto[]) => readonly PickedPhoto[]) {
  const next = update(picked.get(list) ?? nothing);
  picked.set(list, next);
  const saved: readonly SavedPhoto[] = next.flatMap(({ key, id }) => (id === undefined ? [] : [{ key, id }]));
  keepDraft(list, saved);
}

function letGo({ url }: PickedPhoto) {
  URL.revokeObjectURL(url);
  files.delete(url);
}

function outcomeOf(answer: Awaited<ReturnType<typeof sendPhoto>>): Pick<PickedPhoto, "id" | "problem"> {
  if (answer.id !== undefined) return { id: answer.id };
  if (answer.isSignedOut) return { problem: "Sign in again, then try this photo again." };
  return { problem: answer.mistakes?.photo ?? answer.problem ?? "This photo wasn't saved. Try again." };
}
