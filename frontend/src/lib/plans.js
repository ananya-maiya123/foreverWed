import { eventOf } from "@/lib/events";
import { themeOf, themesFor } from "@/lib/themes";

// How the plans are described. The server decides what is charged and enforces the limits
// (backend/plans.py), so keep the two in step.
// The launch offer. The server charges the regular price from the day after, so the crossed-out price is a real one.
// Never cross out a price that will not be charged: that is misleading advertising.
const LAUNCH_LAST_DAY = "2027-03-31";
const PRICES = { classic: { launch: 799, regular: 1099 }, premium: { launch: 1499, regular: 1999 } };

export function offerNow(now = Date.now()) {
  const end = Date.parse(`${LAUNCH_LAST_DAY}T00:00:00+05:30`) + 864e5; // midnight in India after the last day
  if (now >= end) return null;
  const day = (t) => new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  return { until: day(end - 1), after: day(end), classic: PRICES.classic.regular, premium: PRICES.premium.regular };
}

function priceOf(key) {
  const { launch, regular } = PRICES[key], offer = offerNow();
  return offer ? { price: launch, regular, off: Math.round((1 - launch / regular) * 100), offer } : { price: regular };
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
