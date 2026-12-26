import { isSample } from "@/lib/events";

// The editor's sections for one kind of event.
// `ph` is a greyed-out example. It is never saved or shown to guests.
// `done` decides when a section gets its tick.
const filled = (...values) => values.some((v) => typeof v === "string" && v.trim());

export function sectionsFor(event) {
  const e = event.editor;
  const [eventsLabel, eventsHint, eventPh] = e.events;
  const [storyLabel, storyHint, storyPh] = e.story;
  const [familyLabel, familyHint, families] = e.family;
  const single = !event.both;
  return [
    { key: "event_type", group: "start", label: "Type of Event", type: "event", hint: "This sets the questions, the wording and the designs you can choose from." },
    {
      key: "hero", group: "start", label: single ? "Name & Date" : "Names & Date", type: "object",
      hint: single ? "The first thing guests see. The name also becomes part of your link." : "The first thing guests see. Your names also become part of your link.",
      done: (c) => filled(c.hero.bride_name) && (single || filled(c.hero.groom_name)) && !isSample(event, c.hero) && filled(c.hero.wedding_date),
      fields: [
        { key: "bride_name", label: e.names[0], type: "text", ph: event.sample[0] },
        ...(single ? [] : [{ key: "groom_name", label: e.names[1], type: "text", ph: event.sample[1] }]),
        ...(e.number ? [{ key: "number", label: e.number[0], type: "text", ph: e.number[1], max: 3 }] : []),
        { key: "wedding_date", label: e.date, type: "datetime" },
        { key: "welcome_message", label: "Welcome Message", type: "textarea", ph: e.welcome },
        { key: "background_type", label: "Background Type", type: "select", options: ["image", "video"] },
        { key: "background_image_url", label: "Background photo (leave empty for the drawn scene)", type: "image" },
      ],
    },
    {
      key: "events", group: "start", label: eventsLabel, type: "array", addLabel: "Add Event", hint: eventsHint,
      done: (c) => c.events.some((i) => filled(i.name)),
      item: [
        { key: "name", label: "Event Name", type: "text", ph: eventPh[0] },
        { key: "date", label: "Date", type: "date" },
        { key: "time", label: "Time", type: "text", ph: eventPh[1] },
        { key: "venue", label: "Venue Name", type: "text", ph: eventPh[2] },
        { key: "description", label: "Description", type: "textarea", ph: eventPh[3] },
      ],
    },
    {
      key: "venue", group: "start", label: "Venue", type: "object",
      hint: "Where it all happens. The address gives guests a map and directions.",
      done: (c) => filled(c.venue.name, c.venue.address),
      fields: [
        { key: "name", label: "Venue Name", type: "text", ph: event.key === "housewarming" ? "Our new home" : "Lakeside Palace" },
        { key: "address", label: "Full Address", type: "textarea", ph: "12 Lake Road, Mysuru, Karnataka 570001" },
        { key: "map_embed_url", label: "Google Maps Embed URL (optional)", type: "text" },
        { key: "map_link", label: "Google Maps Link (optional)", type: "text" },
      ],
    },
    {
      key: "story", group: "extra", label: storyLabel, type: "array", addLabel: "Add Moment", hint: storyHint,
      done: (c) => c.story.some((m) => filled(m.title, m.description)),
      item: [
        { key: "date", label: "Date / Year", type: "text", ph: storyPh[0] },
        { key: "title", label: "Title", type: "text", ph: storyPh[1] },
        { key: "description", label: "Description", type: "textarea", ph: storyPh[2] },
        { key: "image", label: "Photo", type: "image" },
      ],
    },
    { key: "gallery", group: "extra", label: "Photo Gallery", type: "gallery",
      hint: "Your favourite photos. Five to ten works well.", done: (c) => c.gallery.length > 0 },
    {
      key: "family", group: "extra", label: familyLabel, type: "object", hint: familyHint,
      done: (c) => filled(c.family.bride_description, families[1] ? c.family.groom_description : ""),
      fields: families.flatMap(([title, details], i) => {
        const side = i ? "groom" : "bride", name = families[1] ? title : "Hosts";
        return [
          { key: `${side}_title`, label: families[1] ? `${name} Title` : "Heading", type: "text", ph: title },
          { key: `${side}_description`, label: families[1] ? `${name} Details` : "Names", type: "textarea", ph: details },
        ];
      }),
    },
    {
      key: "schedule", group: "extra", label: "Schedule", type: "array", addLabel: "Add Schedule Item", hint: e.schedule[0],
      done: (c) => c.schedule.some((i) => filled(i.title)),
      item: [
        { key: "time", label: "Time", type: "text", ph: e.schedule[1][0] },
        { key: "title", label: "Title", type: "text", ph: e.schedule[1][1] },
        { key: "description", label: "Description", type: "textarea", ph: e.schedule[1][2] },
      ],
    },
    {
      key: "dress_code", group: "extra", label: "Dress Code", type: "array", addLabel: "Add Dress Code", hint: e.dress[0],
      done: (c) => c.dress_code.some((i) => filled(i.event_name, i.description)),
      item: [
        { key: "event_name", label: "Event Name", type: "text", ph: e.dress[1][0] },
        { key: "description", label: "Dress Code Description", type: "textarea", ph: e.dress[1][1] },
      ],
    },
    {
      key: "accommodation", group: "extra", label: "Accommodation", type: "array", addLabel: "Add Hotel",
      hint: "Useful if guests are travelling.",
      done: (c) => c.accommodation.some((i) => filled(i.hotel_name)),
      item: [
        { key: "hotel_name", label: "Hotel Name", type: "text", ph: "Hotel Lakeview" },
        { key: "address", label: "Address", type: "textarea", ph: "5 Palace Road, Mysuru" },
        { key: "contact", label: "Contact Number", type: "text", ph: "+91 98765 43210" },
        { key: "description", label: "Description", type: "textarea", ph: `Ten minutes from the venue. Mention our ${event.one} when booking.` },
      ],
    },
    {
      key: "gifts", group: "extra", label: "Gifts", type: "object",
      hint: "Add a UPI QR code or a registry link, or leave just the message.",
      done: (c) => filled(c.gifts.upi_qr_url, c.gifts.registry_link),
      fields: [
        { key: "message", label: "Message", type: "textarea", ph: "Your presence is the greatest gift of all." },
        { key: "upi_qr_url", label: "UPI QR Code", type: "image" },
        { key: "registry_link", label: "Gift Registry Link", type: "text" },
      ],
    },
    {
      key: "music", group: "extra", label: "Music", type: "object",
      hint: "A song guests can play. Switch it on after adding the file.",
      done: (c) => c.music.enabled && filled(c.music.track_url),
      fields: [
        { key: "enabled", label: "Enable Background Music", type: "switch" },
        { key: "track_name", label: "Track Name", type: "text", ph: "Our song" },
        { key: "track_url", label: "Music File", type: "audio" },
      ],
    },
    { key: "theme", group: "settings", label: "Theme", type: "theme" },
    {
      key: "notifications", group: "settings", label: "Notifications", type: "object",
      fields: [{ key: "email_enabled", label: "Email me when a guest RSVPs", type: "switch" }],
    },
  ];
}
