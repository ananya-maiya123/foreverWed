// How the plans are described. The server decides what is charged and enforces the limits
// (backend/plans.py), so keep the two in step.
export const PLANS = [
  {
    key: "free", name: "Free", price: 0, blurb: "Try it, or share a small event",
    features: ["Romance Rose theme", "3 photos", "See up to 10 RSVPs", "Shows a small “Made with ForeverWed”", "Online until 1 day after your last event"],
  },
  {
    key: "classic", name: "Classic", price: 799, blurb: "Everything most weddings need",
    features: ["All 5 themes", "20 photos and music", "See up to 150 RSVPs", "No “Made with” line", "Online for 1 month after"],
  },
  {
    key: "premium", name: "Premium", price: 1499, blurb: "The full experience, and a keepsake",
    features: ["All 5 themes", "100 photos, music and video", "Unlimited RSVPs", "Guest list download", "No “Made with” line", "Online for 1 year after"],
  },
];

export const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
