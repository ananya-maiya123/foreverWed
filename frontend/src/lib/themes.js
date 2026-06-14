// Wedding website themes — applied live to the public site via CSS variables.
// Each theme overrides the --wed-* HSL channel variables.

export const THEMES = [
  {
    key: "romance",
    name: "Romance Rose",
    swatch: { bg: "#FAF9F6", accent: "#C27A7E", gold: "#C8A97E" },
    vars: {
      "--wed-bg": "40 33% 97%",
      "--wed-surface": "33 24% 94%",
      "--wed-ink": "0 0% 17%",
      "--wed-muted": "32 8% 34%",
      "--wed-accent": "357 37% 62%",
      "--wed-gold": "35 40% 64%",
      "--wed-sage": "96 9% 91%",
      "--wed-line": "37 22% 87%",
    },
  },
  {
    key: "emerald",
    name: "Royal Emerald",
    swatch: { bg: "#F7F6F1", accent: "#1F6B4F", gold: "#C8A97E" },
    vars: {
      "--wed-bg": "48 20% 96%",
      "--wed-surface": "100 13% 94%",
      "--wed-ink": "156 22% 14%",
      "--wed-muted": "142 10% 32%",
      "--wed-accent": "158 55% 27%",
      "--wed-gold": "35 40% 64%",
      "--wed-sage": "130 11% 90%",
      "--wed-line": "110 11% 87%",
    },
  },
  {
    key: "midnight",
    name: "Midnight Gold",
    swatch: { bg: "#14110F", accent: "#E0C690", gold: "#E0C690" },
    vars: {
      "--wed-bg": "24 14% 7%",
      "--wed-surface": "30 15% 10%",
      "--wed-ink": "36 38% 93%",
      "--wed-muted": "36 18% 67%",
      "--wed-accent": "40 56% 72%",
      "--wed-gold": "40 56% 72%",
      "--wed-sage": "30 14% 15%",
      "--wed-line": "33 15% 16%",
    },
  },
  {
    key: "coastal",
    name: "Coastal Blue",
    swatch: { bg: "#F5F8FA", accent: "#3E7C9B", gold: "#C8A97E" },
    vars: {
      "--wed-bg": "200 38% 97%",
      "--wed-surface": "200 30% 94%",
      "--wed-ink": "205 26% 16%",
      "--wed-muted": "206 14% 34%",
      "--wed-accent": "200 43% 43%",
      "--wed-gold": "35 40% 64%",
      "--wed-sage": "197 27% 91%",
      "--wed-line": "200 22% 87%",
    },
  },
  {
    key: "blush",
    name: "Blush Garden",
    swatch: { bg: "#FBF6F4", accent: "#D98A8A", gold: "#CBA46E" },
    vars: {
      "--wed-bg": "15 50% 97%",
      "--wed-surface": "12 41% 94%",
      "--wed-ink": "0 14% 20%",
      "--wed-muted": "0 11% 38%",
      "--wed-accent": "0 51% 70%",
      "--wed-gold": "35 47% 61%",
      "--wed-sage": "30 22% 91%",
      "--wed-line": "18 30% 88%",
    },
  },
];

export const getThemeVars = (key) => (THEMES.find((t) => t.key === key) || THEMES[0]).vars;
