/**
 * Central business details. Edit here and the whole site updates.
 * Sourced from swissglasses.com.ng (Dec 2026) — confirm with the client.
 */
export const site = {
  name: "SwissVision Home Optical Services",
  shortName: "SwissVision Home",
  parent: "SwissVision Eye Clinic",
  tagline: "Specialist eye care, in the privacy of your home.",
  // Netlify sets URL (the site's main address) at build time, used if NEXT_PUBLIC_SITE_URL is not set.
  url: process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000",
  email: "swissglasses23@gmail.com",
  /** International format, digits only, e.g. "2348034452070". Leave empty to hide WhatsApp buttons. */
  whatsapp: "",
  cities: ["Lagos", "Abuja"] as const,
};

export const branches = [
  {
    name: "SwissGlasses Lekki",
    city: "Lagos",
    address: "Tyto Pagoda Mall, 31b Admiralty Way, opp. Brasas Place, Lekki, Lagos",
    phone: "0913 844 8777",
    tel: "+2349138448777",
  },
  {
    name: "SwissGlasses Abuja",
    city: "Abuja",
    address: "3rd Floor, Hmedix Complex, 95 Yakubu Gowon Crescent, Asokoro (beside EcoBank), Abuja",
    phone: "0803 445 2070",
    tel: "+2348034452070",
  },
] as const;

export const services = [
  {
    id: "home-exam",
    title: "Comprehensive Eye Examination",
    kicker: "At home or office",
    body: "A full clinical eye examination where you are: vision and refraction, eye health and pressure checks, with a clear explanation of every finding.",
    image: "service-home-exam",
  },
  {
    id: "family",
    title: "Family Eye Care Visit",
    kicker: "For the whole household",
    body: "One unhurried visit for parents, children and older relatives. Each person is examined in turn and gets their own recommendations.",
    image: "service-family",
  },
  {
    id: "corporate",
    title: "Corporate Eye Check",
    kicker: "For your team",
    body: "Eye screening at your office for staff who spend long hours on screens. We schedule it around your working day.",
    image: "service-corporate",
  },
  {
    id: "follow-up",
    title: "Follow-up Consultation",
    kicker: "Continuity of care",
    body: "A review of earlier findings, how new lenses are settling in, or how an existing condition is progressing.",
    image: "service-follow-up",
  },
] as const;

export const timeWindows = [
  "8:00 AM – 10:00 AM",
  "10:00 AM – 12:00 PM",
  "12:00 PM – 2:00 PM",
  "2:00 PM – 4:00 PM",
  "4:00 PM – 6:00 PM",
] as const;

export const staffRanges = ["1 – 10", "11 – 25", "26 – 50", "51 – 100", "100+"] as const;
