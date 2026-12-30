// Lettering for the downloadable cards: one collection, with three title fonts that share a warm, high-contrast look and one clear font
// for everything people must read. name: [font, weight, size, line height, style]; accent: colour of the name and the day.
// narrow: keeps the name off the drawings at the sides. Paid websites keep the fonts in themes.js, so invitations already out do not change.
export const TEXT_FONT = "Alegreya Sans";
const CEREMONY = ["Bodoni Moda", 500, 86, 1.02, "italic"];
const FESTIVE = ["Yeseva One", 400, 76, 1.04, "normal"];
const FUN = ["Caprasimo", 400, 78, 1.02, "normal"];

export const CARD_FONTS = {
  mandap: { name: CEREMONY, accent: "#a30f2d" },
  promise: { name: CEREMONY, accent: "#7d5a10" },
  balloons: { name: FUN, accent: "#ffd85c" },
  clouds: { name: FUN, accent: "#1f5688" },
  cradle: { name: CEREMONY, accent: "#a3310f" },
  doorway: { name: FESTIVE, accent: "#ffcf5c" },
  champagne: { name: CEREMONY, accent: "#f0cf8b" },
  festive: { name: FESTIVE, accent: "#ffd166", narrow: true },
  rangoli: { name: FESTIVE, accent: "#ffeeb8" },
  dholak: { name: FESTIVE, accent: "#9c0f5f" },
  henna: { name: FESTIVE, accent: "#7a2410" },
  crescent: { name: FESTIVE, accent: "#0c5a5c", narrow: true },
  countdown: { name: FUN, accent: "#ffd84d" },
  chalkboard: { name: FUN, accent: "#ffe28a" },
  dandiya: { name: FESTIVE, accent: "#ffc928" },
  openroad: { name: FUN, accent: "#9a2f3f" },
  splash: { name: FUN, accent: "#8a0a3b" },
  airmail: { name: FUN, accent: "#9a1c19", top: 142 },
};
