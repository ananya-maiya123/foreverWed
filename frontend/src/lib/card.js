import { eventOf, namesOf } from "@/lib/events";

// The free card is made in the browser. What people type stays in this tab until they buy a plan.
const KEY = "free-card";
export const EMPTY = { bride_name: "", groom_name: "", number: "", wedding_date: "", venue: "", address: "", message: "", contact: "" };

export function savedCard(eventType) {
  try {
    const card = JSON.parse(sessionStorage.getItem(KEY)) || {};
    return card.event === eventType ? { ...EMPTY, ...card } : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}

export function saveCard(eventType, card) {
  try { sessionStorage.setItem(KEY, JSON.stringify({ ...card, event: eventType })); } catch { /* private browsing */ }
}

export const clearCard = () => { try { sessionStorage.removeItem(KEY); } catch { /* private browsing */ } };

// What still has to be filled in, in words. Empty when the card is ready.
export function missing(eventType, card) {
  const event = eventOf(eventType);
  if (namesOf(event, card).length < (event.both ? 2 : 1)) return event.both ? "Add both names first." : "Add the name first.";
  if (!card.wedding_date) return "Add the date first.";
  return "";
}

export function whenOf(card) {
  const d = new Date(card.wedding_date);
  if (!card.wedding_date || Number.isNaN(d.getTime())) return [null, ""];
  const part = (options) => d.toLocaleDateString("en-IN", options);
  return [
    { weekday: part({ weekday: "long" }), day: d.getDate(), month: part({ month: "long" }), year: d.getFullYear() },
    d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase(),
  ];
}

const dataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
});

// The page's styles, with the fonts this card uses put inside, because a picture cannot load files.
async function stylesFor(node) {
  const used = new Set([node, ...node.querySelectorAll("*")].flatMap((n) => getComputedStyle(n).fontFamily.split(",").map((f) => f.trim().replace(/["']/g, ""))));
  const text = node.textContent;
  let css = "";
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; } // another site's stylesheet
    for (const rule of rules) {
      if (!(rule instanceof CSSFontFaceRule)) { css += rule.cssText; continue; }
      if (!used.has(rule.style.getPropertyValue("font-family").replace(/["']/g, ""))) continue;
      const ranges = [...rule.style.getPropertyValue("unicode-range").matchAll(/U\+([0-9A-F]+)(?:-([0-9A-F]+))?/gi)].map(([, a, b]) => [parseInt(a, 16), parseInt(b || a, 16)]);
      if (ranges.length && ![...text].some((c) => ranges.some(([a, b]) => c.codePointAt(0) >= a && c.codePointAt(0) <= b))) continue;
      const src = rule.style.getPropertyValue("src").match(/url\(["']?([^"')]+)["']?\)/);
      if (!src) continue;
      const file = await fetch(new URL(src[1], sheet.href || document.baseURI));
      if (!file.ok) throw new Error("Font not loaded");
      css += rule.cssText.replace(/src:[^;]+;/, `src: url(${await dataUrl(await file.blob())});`);
    }
  }
  return css;
}

// Draw the card, exactly as shown, into a PNG twice its size.
export async function cardPicture(node, width, height) {
  await document.fonts.ready;
  const copy = node.cloneNode(true);
  copy.style.transform = "none";
  const wrap = document.createElement("div");
  wrap.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
  wrap.style.lineHeight = "1.5"; // the page sets this on <html>, which a picture lacks
  const style = document.createElement("style");
  style.textContent = await stylesFor(node);
  wrap.append(style, copy);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(wrap)}</foreignObject></svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  await new Promise((r) => setTimeout(r, 250)); // Safari reads fonts inside a picture a moment later
  const canvas = document.createElement("canvas");
  canvas.width = width * 2;
  canvas.height = height * 2;
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No picture"))), "image/png"));
}
