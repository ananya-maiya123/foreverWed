// More occasions for the free card. Each one is a party with a name, a message and a design
// of its own. `theme` must be a key in lib/themes.js, used only once.
export const IDEAS = [
  { key: "diwali", name: "Diwali Party", theme: "rangoli", message: "Lamps, laughter and far too many sweets. Come and celebrate with us!" },
  { key: "sangeet", name: "Sangeet Night", theme: "dholak", message: "Bring your dancing shoes. The families have been rehearsing!" },
  { key: "mehendi", name: "Mehendi Party", theme: "henna", message: "An afternoon of henna, music and chaat." },
  { key: "eid", name: "Eid Dinner", theme: "crescent", message: "Join us for biryani, sheer khurma and good company." },
  { key: "newyear", name: "New Year's Eve", theme: "countdown", message: "Let's count down to midnight together." },
  { key: "graduation", name: "Graduation Party", theme: "chalkboard", message: "The exams are over. Come and celebrate with us!" },
  { key: "garba", name: "Garba Night", theme: "dandiya", message: "Nine nights, one big circle. Dandiya sticks provided." },
  { key: "retirement", name: "Retirement Party", theme: "openroad", message: "Raise a glass to a wonderful career, and the holidays ahead." },
  { key: "pool", name: "Pool Party", theme: "splash", message: "Sun, snacks and a splash. Bring a towel!" },
  { key: "farewell", name: "Farewell Party", theme: "airmail", message: "One last get-together before the big move." },
];
export const ideaOf = (key) => IDEAS.find((i) => i.key === key);
