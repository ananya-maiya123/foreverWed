// The kinds of event, with the wording for each one's page, editor and invitation.
// Keys, sample names and themes must match backend/events.py.
//
// The stored fields keep their first names: `bride_name` is the first (or only) name,
// `groom_name` the second and `wedding_date` the date.

const REPLIES = [["The Rao family", "4 coming"], ["Nisha", "2 coming"], ["Uncle Prakash", "Can't make it"], ["Leela and Tom", "2 coming"]];
const MAP = ["map", "One tap to the venue", "A map and directions, right on the page."];
const SONG = ["music", "Your song, playing softly", "Guests can turn it on, and off again."];

export const EVENTS = [
  {
    key: "wedding", path: "/weddings", plural: "Weddings", one: "wedding", both: true, theme: "romance", sample: ["Aanya", "Vihaan"],
    card: "Every function, both families and all your guests, together on one page.",
    invite: { intro: "We're getting married", story: ["How it began", "Our Story"], events: "Wedding Events", family: ["With blessings from", "Our Families"], families: ["Bride's Family", "Groom's Family"] },
    editor: {
      names: ["Bride Name", "Groom Name"], date: "Wedding Date & Time", welcome: "Together with our families, we invite you to celebrate our wedding.",
      events: ["Wedding Events", "Add each function guests are invited to, such as the mehendi, wedding and reception.", ["Mehendi", "4:00 PM onwards", "The Garden Lawn", "An afternoon of henna, music and chaat."]],
      story: ["Our Story", "Two or three moments are plenty: how you met, the proposal, today.", ["2019", "How we met", "We were seated next to each other at a friend's wedding, and talked all night."]],
      family: ["Family", "Introduce both families. A family you leave blank is not shown.", [["Bride's Family", "Daughter of Meera and Suresh Rao"], ["Groom's Family", "Son of Anita and Rajesh Shah"]]],
      schedule: ["The running order for the wedding day.", ["9:30 AM", "Baraat arrives", "Join us at the main gate."]],
      dress: ["Help guests decide what to wear to each function.", ["Haldi", "Yellow or white, and something you don't mind staining."]],
    },
    page: {
      colors: { deep: "#650a20", button: "#7d0c26", band: "#052a21", card: "#5a0a1e", cream: "#f8f1e6", night: "#240209" },
      title: "Your wedding invitation, in one lovely link", lead: "Functions, photos, directions and RSVPs, on a page your guests will love opening.",
      looks: ["Five looks, each with its own mood", "Roses, a palace, the stars, the sea or a garden. Or use your own photo behind your names. You can switch looks at any time."],
      posterTop: ["Together with", "their families"], posters: [["Meera", "Arjun"], ["Zoya", "Kabir"], ["Tara", "Dev"], ["Anna", "Rohan"], ["Priya", "Sam"]],
      band: "Fewer “what time?” calls. More celebrating.",
      list: ["Every function in its place", "The time, venue and dress code for each one.", [["Mehendi", "Friday, 4 pm", "Greens and yellows"], ["Haldi", "Saturday, 10 am", "Clothes you can stain"], ["Wedding", "Sunday, 7 am", "Silks and traditional"], ["Reception", "Sunday, 7 pm", "Dress to dance"]]],
      extras: [MAP, ["photos", "Your story, in photos", "How you met, and the pictures you love most."], SONG],
      begin: "Names, date and venue are enough to begin. Add your story and photos whenever you like.",
      closing: "Your guests are waiting for this one", plan: "Everything most weddings need",
    },
  },
  {
    key: "engagement", path: "/engagements", plural: "Engagements", one: "engagement", both: true, theme: "promise", sample: ["Isha", "Karan"],
    card: "You said yes. Now share the ring ceremony with everyone you love.",
    invite: { intro: "We're engaged!", story: ["How it began", "Our Story"], events: "The Celebration", family: ["With blessings from", "Our Families"], families: ["Her Family", "His Family"] },
    editor: {
      names: ["First Name", "Partner's Name"], date: "Engagement Date & Time", welcome: "We said yes! Join us as we exchange rings.",
      events: ["Functions", "Add each part guests are invited to, such as the ring ceremony and dinner.", ["Ring Ceremony", "6:30 PM", "The Terrace", "We exchange rings at seven, with dinner to follow."]],
      story: ["Our Story", "How you met, and how the question was asked.", ["2023", "The question", "On a rainy evening, with two cups of chai."]],
      family: ["Family", "Introduce both families. A family you leave blank is not shown.", [["Her Family", "Daughter of Meera and Suresh Rao"], ["His Family", "Son of Anita and Rajesh Shah"]]],
      schedule: ["The running order for the evening.", ["7:00 PM", "Exchange of rings", "Please be seated a little before."]],
      dress: ["Help guests decide what to wear.", ["Ring Ceremony", "Festive, in soft pastels."]],
    },
    page: {
      colors: { deep: "#234236", button: "#2c5444", band: "#1c382e", card: "#8a6420", cream: "#f3f4ea", night: "#142a22" },
      title: "You said yes. Now invite everyone", lead: "The ring ceremony, the dinner and the story of the proposal, on one page you can send today.",
      looks: ["Six looks for one big promise", "Start with two gold rings among the leaves, or choose roses, a palace, the stars, the sea or a garden."],
      posterTop: ["We're", "engaged"], posters: [["Isha", "Karan"], ["Riya", "Neil"], ["Sara", "Imran"], ["Diya", "Yash"], ["Maria", "Joel"], ["Pooja", "Aman"]],
      band: "One evening, and everyone knows the plan.",
      list: ["The evening, step by step", "So nobody misses the moment with the rings.", [["Welcome drinks", "Saturday, 6 pm", "On the terrace"], ["Ring ceremony", "7 pm", "Please be seated by 6:45"], ["Dinner", "8:30 pm", "Vegetarian and Jain options"], ["Music and dancing", "9:30 pm", "Until late"]]],
      extras: [MAP, ["photos", "The proposal, in photos", "The question, the ring and the happy tears."], SONG],
      begin: "Names, date and venue are enough to begin. Add the proposal story whenever you like.",
      closing: "Share the news in style", plan: "Everything most engagements need",
    },
  },
  {
    key: "birthday", path: "/birthdays", plural: "Birthdays", one: "birthday", both: false, theme: "balloons", sample: ["Aarav", ""],
    card: "First birthdays, sixtieths and every candle in between.",
    invite: { intro: "You're invited to a birthday party for", number: (n) => `Turning ${n}`, story: ["The years so far", "Look How Far We've Come"], events: "The Party", family: ["With love from", "Your Hosts"], families: ["Hosted by", ""] },
    editor: {
      names: ["Whose Birthday?"], number: ["Turning (age, optional)", "5"], date: "Party Date & Time", welcome: "Come for the cake, stay for the fun!",
      events: ["The Party", "Add each part of the day, such as games, cake and dinner.", ["Games and Magic Show", "4:00 PM", "The Clubhouse Lawn", "Bring your loudest cheers."]],
      story: ["The Years So Far", "A few favourite moments, from baby photos to today.", ["2021", "First steps", "Straight towards the biscuit tin."]],
      family: ["Hosts", "Tell guests who is inviting them.", [["Hosted by", "Meera and Suresh, with big brother Kabir"]]],
      schedule: ["The running order for the party.", ["5:30 PM", "Cake cutting", "Gather around the big table."]],
      dress: ["Is there a theme? Tell guests here.", ["Party theme", "Superheroes, or your brightest colours."]],
    },
    page: {
      colors: { deep: "#8c0f45", button: "#a31250", band: "#3a0f4f", card: "#a83408", cream: "#fff3e6", night: "#4d0828" },
      title: "A birthday invitation as fun as the party", lead: "The time, the theme, the cake and the headcount, all in one bright link.",
      looks: ["Six looks, from balloons to black tie", "Balloons and cake for the little ones, gold and stars for a grand sixtieth. Or put the birthday star's photo behind their name."],
      posterTop: ["Come and celebrate", "with"], posters: [["Aarav"], ["Naina"], ["Grandpa Joe"], ["Vikram"], ["Zara"], ["Tanvi"]],
      band: "Know who is coming before you order the cake.",
      list: ["The party plan", "Parents know when to drop off, and when to pick up.", [["Games and magic show", "Saturday, 4 pm", "On the lawn"], ["Cake cutting", "5:30 pm", "Chocolate, of course"], ["Dinner", "6 pm", "Pizza and chaat"], ["Return gifts", "7 pm", "See you next year"]]],
      extras: [MAP, ["photos", "Then and now", "Baby photos and the best moments of each year."], ["music", "Their favourite song", "Guests can turn it on, and off again."]],
      begin: "A name, date and place are enough to begin. Add photos whenever you like.",
      closing: "Let's get this party started", plan: "Everything most parties need",
    },
  },
  {
    key: "babyshower", path: "/baby-showers", plural: "Baby showers", one: "baby shower", both: false, theme: "clouds", sample: ["Nitya", ""],
    card: "Godh bharai, seemantham or an afternoon of games and cake.",
    invite: { intro: "Join us for a baby shower for", story: ["Waiting for you", "Our Little Journey"], events: "The Celebration", family: ["With love from", "Your Hosts"], families: ["Hosted by", ""] },
    editor: {
      names: ["Who Is the Shower For?"], date: "Date & Time", welcome: "A little one is on the way!",
      events: ["The Celebration", "Add each part, such as the blessings, games and lunch.", ["Blessings", "11:00 AM", "At home", "Please bring your good wishes, and a story from your own childhood."]],
      story: ["Our Journey", "Share as much or as little as you like.", ["This spring", "The happy news", "We told the grandparents first."]],
      family: ["Hosts", "Tell guests who is inviting them.", [["Hosted by", "Her sisters, Anu and Divya"]]],
      schedule: ["The running order for the day.", ["12:00 PM", "Guess the date", "The closest guess wins a prize."]],
      dress: ["Help guests decide what to wear.", ["Everyone", "Soft yellows and greens."]],
    },
    page: {
      colors: { deep: "#1f4a6b", button: "#255a82", band: "#1d3f5c", card: "#9c4660", cream: "#eef6fa", night: "#16324a" },
      title: "Someone small is coming. Tell everyone", lead: "Invite family and friends to bless the parents-to-be, with everything they need on one gentle page.",
      looks: ["Six looks, all of them gentle", "A sleepy bear on the moon to begin with. Or roses, a palace, the stars, the sea or a garden."],
      posterTop: ["A baby shower", "for"], posters: [["Nitya"], ["Sneha"], ["Fatima"], ["Kavya"], ["Grace"], ["Ritu"]],
      band: "Less organising, more putting your feet up.",
      list: ["The day at a glance", "Blessings, games and lunch, in order.", [["Blessings", "Sunday, 11 am", "Bangles for everyone"], ["Games", "12 pm", "Guess the birth date"], ["Lunch", "1 pm", "All her favourites"], ["Cake", "2:30 pm", "And a little surprise"]]],
      extras: [MAP, ["gift", "A gift list that helps", "Link your registry, so nobody buys the same pram."], ["photos", "Photos to treasure", "From the happy news to today."]],
      begin: "A name, date and place are enough to begin. Add photos whenever you like.",
      closing: "The first of many celebrations", plan: "Everything most showers need",
    },
  },
  {
    key: "naming", path: "/naming-ceremonies", plural: "Naming ceremonies", one: "naming ceremony", both: false, theme: "cradle", sample: ["Baby Anvi", ""],
    card: "Namkaran, cradle ceremony, aqiqah or christening. Introduce your little one.",
    invite: { intro: "Come and bless our little one", story: ["Our happiest days", "Hello, World"], events: "The Ceremony", family: ["With joy from", "The Family"], families: ["Proud Parents", ""] },
    editor: {
      names: ["Baby's Name (or “Our Baby Girl” to keep it secret)"], date: "Ceremony Date & Time", welcome: "Please join us and bless our little one.",
      events: ["The Ceremony", "Add each part, such as the prayers, naming and lunch.", ["Cradle Ceremony", "10:00 AM", "At home", "The name will be whispered at half past ten."]],
      story: ["Hello, World", "First days, first smiles, and how you chose the name.", ["12 August", "The day you arrived", "Ten tiny fingers, and one very loud voice."]],
      family: ["Family", "Introduce the parents and grandparents.", [["Proud Parents", "Meera and Suresh Rao"]]],
      schedule: ["The running order for the day.", ["10:30 AM", "Naming", "Please gather around the cradle."]],
      dress: ["Help guests decide what to wear.", ["Everyone", "Traditional, in light cotton."]],
    },
    page: {
      colors: { deep: "#7a2416", button: "#8f2c1b", band: "#5a1c26", card: "#8a5a08", cream: "#fdf5df", night: "#451310" },
      title: "Introduce your little one, beautifully", lead: "The ceremony, the prayers and lunch for everyone, on one page the grandparents will want to forward.",
      looks: ["Six looks for a very small guest of honour", "A golden cradle with lotuses to begin with. Or roses, a palace, the stars, the sea or a garden."],
      posterTop: ["Come and bless", "our little one"], posters: [["Baby Anvi"], ["Baby Aryan"], ["Baby Noor"], ["Baby Leo"], ["Baby Tara"], ["Baby Mira"]],
      band: "Grandparents near and far, all in the know.",
      list: ["The ceremony, in order", "So everyone is there when the name is shared.", [["Prayers", "Sunday, 9:30 am", "In the pooja room"], ["Naming", "10:30 am", "Around the cradle"], ["Blessings", "11 am", "Elders first"], ["Lunch", "12:30 pm", "Served on banana leaves"]]],
      extras: [MAP, ["photos", "First photos", "For family who can't be there in person."], ["music", "A lullaby, if you like", "Guests can turn it on, and off again."]],
      begin: "The date and place are enough to begin. You can keep the name a surprise.",
      closing: "A small name, a big welcome", plan: "Everything most ceremonies need",
    },
  },
  {
    key: "housewarming", path: "/housewarmings", plural: "Housewarmings", one: "housewarming", both: false, theme: "doorway", sample: ["The Rao Family", ""],
    card: "Griha pravesh, a pooja and lunch, or just open doors and good food.",
    invite: { intro: "Welcome to our new home", story: ["Brick by brick", "How We Got Here"], events: "The Day", family: ["Waiting to welcome you", "Your Hosts"], families: ["Your Hosts", ""] },
    editor: {
      names: ["Family or Host Name"], date: "Date & Time", welcome: "Our new home will feel complete with you in it.",
      events: ["The Day", "Add each part guests are invited to, such as the pooja and lunch.", ["Griha Pravesh Pooja", "8:30 AM", "Our new home", "The pooja begins at nine. Breakfast is ready from eight."]],
      story: ["How We Got Here", "The search, the building work, the keys.", ["March", "We got the keys", "And sat on the floor with takeaway dosas."]],
      family: ["Hosts", "Tell guests who lives here now.", [["Your Hosts", "Meera, Suresh, Kabir and Ammamma"]]],
      schedule: ["The running order for the day.", ["9:00 AM", "Pooja begins", "Please leave footwear at the door."]],
      dress: ["Help guests decide what to wear.", ["Pooja", "Traditional and comfortable."]],
    },
    page: {
      colors: { deep: "#0b444c", button: "#0d5560", band: "#093a41", card: "#9c3d0c", cream: "#fdf4e3", night: "#062b31" },
      title: "New home. Open doors. Everyone's invited", lead: "The pooja time, lunch and how to find you, on one page that saves you fifty phone calls.",
      looks: ["Six looks to hang at your door", "Marigolds and mango leaves to begin with. Or use a photo of the new house behind your name."],
      posterTop: ["Welcome to", "our new home"], posters: [["The Rao Family"], ["The Shahs"], ["The Khans"], ["The Menons"], ["The D'Souzas"], ["The Mehtas"]],
      band: "Nobody has to call from the wrong gate.",
      list: ["The day, from pooja to lunch", "Guests can come for all of it, or just the food.", [["Griha pravesh pooja", "Sunday, 9 am", "Footwear at the door"], ["Breakfast", "From 8 am", "Idli, vada and filter coffee"], ["House tour", "11 am", "Mind the wet paint"], ["Lunch", "12:30 pm", "On the terrace"]]],
      extras: [["map", "Directions to the door", "A map for the address nobody knows yet."], ["photos", "From plot to home", "Before, during and after."], ["gift", "No gifts, or just a plant", "Say it once, politely."]],
      begin: "Your family name, the date and the address are enough to begin.",
      closing: "Your home, and the people who make it one", plan: "Everything most housewarmings need",
    },
  },
  {
    key: "anniversary", path: "/anniversaries", plural: "Anniversaries", one: "anniversary", both: true, theme: "champagne", sample: ["Sunita", "Ramesh"],
    card: "Twenty-five years, fifty years or the very first.",
    invite: { intro: "Celebrate the anniversary of", number: (n) => `${n} ${Number(n) === 1 ? "year" : "years"} together`, story: ["Then and now", "Our Story"], events: "The Celebration", family: ["With love from", "Your Hosts"], families: ["Hosted by", ""] },
    editor: {
      names: ["First Name", "Partner's Name"], number: ["Years together (optional)", "25"], date: "Celebration Date & Time", welcome: "Join us for an evening of love and laughter.",
      events: ["The Celebration", "Add each part, such as the vows, dinner and dancing.", ["Dinner and Dancing", "7:30 PM", "The Ballroom", "They will take the first dance. Again."]],
      story: ["Our Story", "The wedding, the homes, the children, the holidays.", ["2001", "The wedding day", "It rained, and nobody minded."]],
      family: ["Hosts", "Often the children. Tell guests who is inviting them.", [["Hosted by", "With love from Isha and Karan"]]],
      schedule: ["The running order for the evening.", ["8:00 PM", "A toast", "Glasses ready, please."]],
      dress: ["Help guests decide what to wear.", ["Evening", "Silver, for twenty-five years."]],
    },
    page: {
      colors: { deep: "#5c2233", button: "#6e2a3d", band: "#2b0f1a", card: "#7d5716", cream: "#faf3ea", night: "#1f0a12" },
      title: "All those years deserve a proper party", lead: "Bring old friends and scattered family together, with the evening's plan and the photos that tell the story.",
      looks: ["Six looks for the long-loved", "Champagne and soft gold to begin with. Or put the wedding photo itself behind their names."],
      posterTop: ["Celebrate", "25 years of"], posters: [["Sunita", "Ramesh"], ["Mary", "Thomas"], ["Ayesha", "Farid"], ["Usha", "Mohan"], ["Lata", "Prem"], ["Hema", "Ravi"]],
      band: "Old friends, new grandchildren, one guest list.",
      list: ["An evening in four parts", "Everyone knows when to raise a glass.", [["Welcome drinks", "Saturday, 7 pm", "In the garden"], ["A toast", "8 pm", "From the children"], ["Dinner", "8:30 pm", "The wedding menu, again"], ["Dancing", "10 pm", "Songs from their year"]]],
      extras: [["photos", "Then and now", "The wedding album, next to today."], MAP, ["music", "Their song", "Guests can turn it on, and off again."]],
      begin: "Names, date and venue are enough to begin. Add old photos whenever you find them.",
      closing: "Here's to the next one", plan: "Everything most anniversaries need",
    },
  },
  {
    key: "party", path: "/parties", plural: "Parties & festivals", one: "party", both: false, theme: "festive", sample: ["Diwali Night", ""],
    card: "Diwali, Eid, Christmas, graduations, farewells and good old get-togethers.",
    invite: { intro: "You're invited to", story: ["A little background", "Why We're Celebrating"], events: "What's On", family: ["See you there", "Your Hosts"], families: ["Your Hosts", ""] },
    editor: {
      names: ["Name of Your Event"], date: "Date & Time", welcome: "Good food, good music and our favourite people.",
      events: ["What's On", "Add each part of the event.", ["Dinner on the Terrace", "8:00 PM", "Our place", "Bring your appetite, and a card game."]],
      story: ["The Story", "Tell guests what you are celebrating, if it needs a word.", ["Last year", "The one with the power cut", "Best party we ever had."]],
      family: ["Hosts", "Tell guests who is inviting them.", [["Your Hosts", "Meera and Suresh"]]],
      schedule: ["The running order.", ["7:00 PM", "Lighting the lamps", "Children first."]],
      dress: ["Help guests decide what to wear.", ["Everyone", "Festive and bright."]],
    },
    page: {
      colors: { deep: "#3b1a6b", button: "#4a2184", band: "#1d0f47", card: "#a13a12", cream: "#f8f1fa", night: "#150a36" },
      title: "Any reason to celebrate is a good one", lead: "Festivals, graduations, farewells or Friday night. Say what's on, and see who's coming.",
      looks: ["Six looks for any occasion", "Lamps and fireworks to begin with. Or gold and stars for a formal night, or the sea for a day by the pool."],
      posterTop: ["You're", "invited to"], posters: [["Diwali Night"], ["Eid Dinner"], ["New Year's Eve"], ["Pool Party"], ["Garden Lunch"], ["Farewell"]],
      band: "Stop counting replies in the group chat.",
      list: ["What's on, and when", "Guests can turn up for the part they like best.", [["Lighting the lamps", "Friday, 6:30 pm", "Children first"], ["Snacks and games", "7 pm", "Bring small change"], ["Dinner", "8:30 pm", "Potluck, main dish by us"], ["Fireworks", "10 pm", "From the terrace"]]],
      extras: [MAP, ["photos", "Last year's photos", "Remind them why they should come."], ["music", "Set the mood", "Guests can turn it on, and off again."]],
      begin: "What it's called, when and where are enough to begin.",
      closing: "Now, who's coming?", plan: "Everything most parties need",
    },
  },
];

export { REPLIES };
export const eventOf = (key) => EVENTS.find((e) => e.key === key) || EVENTS[0];

// The names shown on the invitation: two for a couple, otherwise one.
export const namesOf = (event, hero) => [hero.bride_name, event.both ? hero.groom_name : ""].map((n) => (n || "").trim()).filter(Boolean);
export const isSample = (event, hero) => hero.bride_name === event.sample[0] && (!event.both || hero.groom_name === event.sample[1]);
