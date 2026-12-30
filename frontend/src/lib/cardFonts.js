// Lettering for the downloadable cards: a font with character for the name, and a clear one for everything people must read.
// name: [font, weight, size, line height]; text: [font, weight, bold weight]; accent: colour of the name and the day.
// day: the name font has uneven numbers, so the day uses the text font. narrow: keeps the name off the drawings at the sides.
// Paid websites keep the fonts in themes.js, so invitations that are already out do not change.
export const CARD_FONTS = {
  mandap: { name: ["Alex Brush", 400, 96, 0.95], text: ["Cormorant Garamond", 600, 700], accent: "#a30f2d", bigger: 1.1, stroke: 1.2 },
  promise: { name: ["Dancing Script", 700, 98, 0.98], text: ["Josefin Sans", 400, 600], accent: "#7d5a10" },
  balloons: { name: ["Shrikhand", 400, 88, 1.02], text: ["Fredoka", 400, 600], accent: "#ffd85c" },
  clouds: { name: ["Sniglet", 800, 80, 1.02], text: ["Quicksand", 600, 700], accent: "#1f5688" },
  cradle: { name: ["Berkshire Swash", 400, 80, 1.02], text: ["Philosopher", 400, 700], accent: "#a3310f", day: true },
  doorway: { name: ["Yatra One", 400, 70, 1.05], text: ["Mukta", 400, 600], accent: "#ffcf5c" },
  champagne: { name: ["Playball", 400, 82, 1], text: ["Jost", 400, 500], accent: "#f0cf8b" },
  festive: { name: ["Rakkas", 400, 104, 0.92], text: ["Baloo 2", 500, 700], accent: "#ffd166", narrow: true },
  rangoli: { name: ["Rozha One", 400, 88, 0.98], text: ["Laila", 500, 700], accent: "#ffeeb8" },
  dholak: { name: ["Chonburi", 400, 70, 1.08], text: ["Laila", 500, 700], accent: "#9c0f5f" },
  henna: { name: ["Elsie Swash Caps", 900, 78, 1.02], text: ["Cormorant Garamond", 600, 700], accent: "#7a2410", bigger: 1.1, day: true },
  crescent: { name: ["Aref Ruqaa", 700, 82, 1.08], text: ["El Messiri", 500, 700], accent: "#0c5a5c", day: true, narrow: true },
  countdown: { name: ["Righteous", 400, 82, 1], text: ["Josefin Sans", 400, 600], accent: "#ffd84d" },
  chalkboard: { name: ["Cabin Sketch", 700, 78, 1], text: ["Patrick Hand", 400, 400], accent: "#ffe28a", bigger: 1.12 },
  dandiya: { name: ["Modak", 400, 100, 0.92], text: ["Baloo Bhai 2", 500, 700], accent: "#ffc928" },
  openroad: { name: ["Abril Fatface", 400, 72, 1.02], text: ["Jost", 400, 500], accent: "#9a2f3f" },
  splash: { name: ["Pacifico", 400, 82, 1.2], text: ["Fredoka", 500, 600], accent: "#8a0a3b" },
  airmail: { name: ["Yellowtail", 400, 86, 0.98], text: ["Special Elite", 400, 400], accent: "#9a1c19", top: 142 },
};
