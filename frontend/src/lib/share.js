import { eventOf, namesOf } from "@/lib/events";

// What to write when sending the link to guests.
export function shareText({ event_type, hero }, url, over = false) {
  const event = eventOf(event_type), names = namesOf(event, hero).join(" & ");
  if (over) return `Thank you for celebrating with us!\n${names}\n\nSee the photos here:\n${url}`;
  const d = new Date(hero.wedding_date);
  const day = hero.wedding_date && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
  return [event.invite.intro, `*${names}*`, day, "", "See the invitation and reply here:", url].filter((line, i) => line || i === 3).join("\n");
}
export const whatsappLink = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;

// A reply, the way you would tell it to the family.
export function newsOf(r) {
  if (!r.attending) return `${r.name} can't make it`;
  const others = r.guests - 1;
  return `${r.name} is coming${others > 0 ? `, with ${others} ${others === 1 ? "other" : "others"}` : ""}!`;
}
