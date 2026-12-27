import { GALLERY, ROOMS } from "./content";
import type { SlotName } from "./slots";

const ROOM_SLOTS: SlotName[] = ["gallery-1", "gallery-2", "gallery-3", "gallery-4", "gallery-5", "gallery-6"];
const GALLERY_SLOTS: SlotName[] = ["gallery-1", "gallery-2", "gallery-3", "gallery-4", "gallery-5", "gallery-7", "gallery-8", "about", "gallery-6"];

/** Sample photos belong to a name, not to a position, so removing or moving an entry never mixes them up. */
const SAMPLE = new Map<string, SlotName>([
  ...ROOMS.map(([title], i) => [title, ROOM_SLOTS[i]] as const),
  ...GALLERY.map((caption, i) => [caption, GALLERY_SLOTS[i]] as const),
]);
export const sampleSlot = (name?: string) => SAMPLE.get(name ?? "");

export interface Shot { caption: string; image?: string; slot: SlotName }

/** The gallery as visitors see it. Never saved: the samples. Saved empty: nothing. */
export function galleryShots(own?: { caption?: string; image?: string }[]): Shot[] {
  return (own ?? GALLERY.map((caption) => ({ caption, image: "" }))).flatMap(({ caption = "", image }) => {
    const slot = sampleSlot(caption);
    return image || slot ? [{ caption, image, slot: slot ?? "gallery-1" }] : [];
  });
}
