/**
 * Photo slots used across the site. Drop a file named `<slot>.jpg`
 * (or .webp / .png) into /public/images and it replaces the placeholder.
 * See IMAGE_PROMPTS.md for the generation prompt for each slot.
 */
export const imageSlots = {
  hero: { ratio: "4/5", alt: "An optometrist examining a client's eyes in an elegant living room" },
  experience: { ratio: "3/4", alt: "A SwissVision clinician arriving at a client's residence with portable equipment" },
  frames: { ratio: "4/5", alt: "A client trying on designer frames at home" },
  "service-home-exam": { ratio: "4/3", alt: "Eye examination with a handheld instrument at home" },
  "service-family": { ratio: "4/3", alt: "A family at home during an eye care visit" },
  "service-corporate": { ratio: "4/3", alt: "Staff eye screening in a modern office" },
  "service-follow-up": { ratio: "4/3", alt: "A clinician reviewing results with a client" },
  "cta-banner": { ratio: "21/9", alt: "Eyeglasses resting on a table in soft window light" },
  "clinician-hero": { ratio: "4/5", alt: "A confident eye care professional" },
} as const;

export type ImageSlot = keyof typeof imageSlots;
