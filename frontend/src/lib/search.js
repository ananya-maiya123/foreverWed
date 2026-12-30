// Finds a card from everyday words, in English or as people say them at home, and forgives small typing mistakes.
import { EVENTS } from "@/lib/events";
import { IDEAS } from "@/lib/ideas";

const WORDS = {
  wedding: "wedding marriage married marry shaadi shadi vivah vivaha kalyanam kalyana nikah nikaah walima reception haldi baraat bride groom couple church mandap elephant roses save the date",
  engagement: "engagement engaged ring ceremony sagai roka mangni nischitartham nischaya betrothal proposal couple",
  birthday: "birthday bday born cake balloons first sweet sixteen eighteenth twenty first fiftieth sixtieth shashtipurti kids children boy girl",
  babyshower: "baby shower godh bharai seemantham seemantha valaikappu dohale jevan shaad gender reveal pregnancy mother to be mum mom",
  naming: "naming ceremony namkaran namakarana barasala cradle palna aqiqah aqeeqah christening baptism annaprashan rice newborn baby",
  housewarming: "housewarming house warming home griha gruha graha pravesh pravesha grihapravesam new flat apartment pooja puja vastu",
  anniversary: "anniversary silver golden jubilee twenty fifth fiftieth 25th 50th parents vow renewal couple wedding",
  party: "party festival christmas xmas holi onam pongal lohri ugadi gudi padwa ganesh chaturthi durga puja raksha bandhan rakhi karva chauth thanksgiving halloween easter get together reunion kitty housie dinner lunch brunch office corporate cocktail",
  diwali: "diwali deepavali divali lights lamps diya rangoli lakshmi puja pooja festival",
  sangeet: "sangeet music dance dj night dholak wedding function ladies",
  mehendi: "mehendi mehndi mehandi henna haldi wedding function hands",
  eid: "eid iftar ramadan ramzan mubarak bakrid fitr adha moon festival biryani",
  newyear: "new year years eve nye countdown midnight december 31st january",
  graduation: "graduation graduate convocation degree college school passing out exam results farewell students cap",
  garba: "garba dandiya navratri navaratri raas gujarati dance durga festival",
  retirement: "retirement retire retired superannuation send off career office road trip",
  pool: "pool party swimming swim beach summer splash water kids birthday",
  farewell: "farewell goodbye bon voyage send off leaving moving abroad travel office colleague",
};

const capital = (s) => s[0].toUpperCase() + s.slice(1);
export const CARDS = [
  ...EVENTS.map((e) => ({
    key: e.key, name: capital(e.one), eventType: e.key, to: `/create?event=${e.key}`, testid: `event-${e.key}`,
    card: { bride_name: e.page.posters[0][0], groom_name: e.page.posters[0][1] || "", number: { birthday: "5", anniversary: "25" }[e.key] || "", ...(e.key === "housewarming" && { venue: "Shanti Nilaya" }) },
  })),
  ...IDEAS.map((i) => ({
    key: i.key, name: i.name, eventType: "party", theme: i.theme, to: `/create?event=party&idea=${i.key}`, testid: `idea-${i.key}`,
    card: { bride_name: i.name, message: i.message },
  })),
];

const wordsIn = (s) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f']/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const EVERYDAY = new Set(wordsIn("a an the my our your for of to and with on in card cards invite invites invitation invitations design designs theme template free make need want i ceremony function"));

// One slip (a wrong, missing, extra or swapped letter) in words of four letters or more, two from eight.
function near(a, b) {
  const most = a.length >= 8 ? 2 : a.length >= 4 ? 1 : 0;
  if (!most || Math.abs(a.length - b.length) > most) return false;
  let before, last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last; last = row;
  }
  return last[b.length] <= most;
}

const INDEX = CARDS.map((c) => ({ card: c, name: wordsIn(c.name), more: wordsIn(WORDS[c.key] || "") }));

// Best matches first. Every word typed has to fit; words such as "card" or "invitation" are ignored.
export function findCards(text) {
  const typed = wordsIn(text.slice(0, 80));
  let useful = typed.filter((w) => !EVERYDAY.has(w) && !(/^\d/.test(w) && !INDEX.some((c) => c.more.includes(w)))); // "1st", "2027"
  if (!useful.length) return CARDS;
  if (useful.some((w) => w !== "party")) useful = useful.filter((w) => w !== "party"); // "birthday party" is a birthday
  const score = ({ name, more }, w) => {
    if (name.includes(w)) return 6;
    if (name.some((n) => n.startsWith(w))) return 5;
    if (more.includes(w)) return 4;
    if (more.some((n) => n.startsWith(w))) return 3;
    return [...name, ...more].some((n) => near(w, n)) ? 1 : 0;
  };
  const all = INDEX.map((entry, order) => ({ card: entry.card, order, scores: useful.map((w) => score(entry, w)) })).filter((r) => r.scores.every(Boolean));
  const total = (r) => r.scores.reduce((a, b) => a + b, 0);
  const sure = all.filter((r) => !r.scores.includes(1)); // guesses only when nothing really matches
  return (sure.length ? sure : all).sort((a, b) => total(b) - total(a) || a.order - b.order).map((r) => r.card);
}
