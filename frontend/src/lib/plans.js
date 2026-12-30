import { eventOf } from "@/lib/events";
import { themeOf, themesFor } from "@/lib/themes";

// How the plans are described. The server decides what is charged and enforces the limits
// (backend/plans.py), so keep the two in step.
// The launch offer. The site says that prices will go up to the regular ones, so they have to. Set the last day here and in
// backend/plans.py, as "YYYY-MM-DD". While it is empty the owner has not chosen the day yet.
// Never cross out a price that will not be charged: that is misleading advertising.
const LAUNCH_LAST_DAY = "";
const PRICES = { classic: { launch: 799, regular: 1099 }, premium: { launch: 1499, regular: 1999 } };

export function offerNow(now = Date.now(), lastDay = LAUNCH_LAST_DAY) {
  if (lastDay && now >= Date.parse(`${lastDay}T00:00:00+05:30`) + 864e5) return null; // midnight in India after the last day
  return { classic: PRICES.classic.regular, premium: PRICES.premium.regular };
}

function priceOf(key) {
  const { launch, regular } = PRICES[key];
  return offerNow() ? { price: launch, regular, off: Math.round((1 - launch / regular) * 100) } : { price: regular };
}
export const lowestPrice = () => priceOf("classic").price;

export const PLAN_NAMES = { free: "Free", classic: "Classic", premium: "Premium" };

export function plansFor(eventType) {
  const event = eventOf(eventType), classic = priceOf("classic"), premium = priceOf("premium");
  // Without an event, on the home page, the design's name depends on what they choose.
  const own = eventType === "party" ? "A design for each occasion" : eventType ? `${themeOf(event.theme).name} theme` : "The theme made for your event";
  const all = eventType ? `All ${themesFor(eventType).length} themes` : "All themes for your event";
  return [
    {
      key: "free", name: "Free", price: 0, blurb: "A card to download and share",
      features: [own, "Your names, date, place and message", "Download it as a picture", "No account needed", "Small ForeverWed watermark"],
    },
    {
      key: "classic", name: "Classic", ...classic, note: `About ₹${Math.round(classic.price / 100)} a guest for 100 guests`, blurb: eventType ? event.page.plan : "Everything most events need",
      features: ["Your own invitation website", all, "Your own background photo", "20 photos and music", "See up to 150 RSVPs", "No watermark", "Online for 1 month after"],
    },
    {
      key: "premium", name: "Premium", ...premium, best: true, note: `Only ${rupees(premium.price - classic.price)} more than Classic, for 5 times the photos and a full year online`, blurb: "The full experience, and a keepsake",
      features: ["Your own invitation website", all, "Your own background photo or video", "100 photos and music", "Unlimited RSVPs", "Guest list download", "No watermark", "Online for 1 year after"],
    },
  ];
}

// The paid plans side by side: [what, Classic, Premium]. true and false show as a tick and a cross.
export const comparePlans = (eventType) => {
  const designs = `All ${themesFor(eventType).length}`;
  return [
    ["Your own invitation website", true, true],
    ["Designs to choose from", designs, designs],
    ["Your own background", "Photo", "Photo or video"],
    ["Photos", "20", "100"],
    ["Background music", true, true],
    ["RSVPs you can see", "Up to 150", "Unlimited"],
    ["Guest list download", false, true],
    ["Watermark", false, false],
    ["Stays online after the event", "1 month", "1 year"],
  ];
};

export const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
