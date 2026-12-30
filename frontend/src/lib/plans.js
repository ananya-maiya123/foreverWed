import { eventOf } from "@/lib/events";
import { themeOf, themesFor } from "@/lib/themes";

// How the plans are described. The server decides what is charged and enforces the limits
// (backend/plans.py), so keep the two in step.
export const PLAN_NAMES = { free: "Free", classic: "Classic", premium: "Premium" };

export function plansFor(eventType) {
  const event = eventOf(eventType);
  // Without an event, on the home page, the design's name depends on what they choose.
  const own = eventType === "party" ? "A design for each occasion" : eventType ? `${themeOf(event.theme).name} theme` : "The theme made for your event";
  const all = eventType ? `All ${themesFor(eventType).length} themes` : "All themes for your event";
  return [
    {
      key: "free", name: "Free", price: 0, blurb: "A card to download and share",
      features: [own, "Your names, date, place and message", "Download it as a picture", "No account needed", "Shows a small “Made with ForeverWed”"],
    },
    {
      key: "classic", name: "Classic", price: 799, blurb: eventType ? event.page.plan : "Everything most events need",
      features: ["Your own invitation website", all, "20 photos and music", "See up to 150 RSVPs", "No “Made with” line", "Online for 1 month after"],
    },
    {
      key: "premium", name: "Premium", price: 1499, blurb: "The full experience, and a keepsake",
      features: ["Your own invitation website", all, "100 photos, music and video", "Unlimited RSVPs", "Guest list download", "No “Made with” line", "Online for 1 year after"],
    },
  ];
}

// The paid plans side by side: [what, Classic, Premium]. true and false show as a tick and a dash.
export const comparePlans = (eventType) => {
  const designs = `All ${themesFor(eventType).length}`;
  return [
    ["Your own invitation website", true, true],
    ["Designs to choose from", designs, designs],
    ["Photos", "20", "100"],
    ["Background music", true, true],
    ["Video background", false, true],
    ["RSVPs you can see", "Up to 150", "Unlimited"],
    ["Guest list download", false, true],
    ["No “Made with ForeverWed” line", true, true],
    ["Stays online after the event", "1 month", "1 year"],
  ];
};

export const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
