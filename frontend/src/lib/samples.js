// Made-up details for the example cards on /create, one set for each card, with every line of the form filled in.
// They are only shown as examples and never copied into anyone's own card.
const PHONE = "+91 98765 43210"; // the same placeholder number as in the form
const at = (wedding_date, venue, address, host, message, more) => ({ wedding_date, venue, address, contact: `${host}, ${PHONE}`, ...(message && { message }), ...more });

export const SAMPLES = {
  wedding: at("2027-02-14T18:30", "Lakeside Palace", "12 Lake Road, Mysuru", "Rohan", "Together with our families, we invite you to our wedding."),
  engagement: at("2027-01-23T19:00", "The Rose Garden", "8 Park Street, Pune", "Neha", "We said yes! Join us as we exchange rings."),
  birthday: at("2027-04-10T16:00", "Rainbow Play House", "24 Hill Road, Mumbai", "Pooja", "Come for the cake, stay for the fun!"),
  babyshower: at("2027-03-06T11:00", "Magnolia Hall", "5 Temple Street, Chennai", "Kavya", "A little one is on the way!"),
  naming: at("2027-05-16T09:30", "Sri Krishna Hall", "17 Car Street, Udupi", "Anand", "Please join us and bless our little one."),
  housewarming: at("2027-04-25T10:00", "Shanti Nilaya", "42 Garden Lane, Bengaluru", "Lakshmi", "Our new home will feel complete with you in it."),
  anniversary: at("2027-06-19T19:30", "The Grand Terrace", "3 Marine Drive, Kochi", "Divya", "Join us for an evening of love and laughter."),
  party: at("2027-03-20T20:00", "The Courtyard", "9 Church Street, Goa", "Kabir", "Good food, good music and our favourite people.", { bride_name: "Family Dinner" }),
  // These already have a name and a message in lib/ideas.js.
  diwali: at("2027-10-29T19:00", "Mehta House", "21 Civil Lines, Jaipur", "Riya"),
  sangeet: at("2027-02-12T19:30", "Moti Mahal", "6 Fort Road, Udaipur", "Simran"),
  mehendi: at("2027-02-11T15:00", "The Mango Garden", "14 Canal Road, Amritsar", "Jasleen"),
  eid: at("2027-03-10T19:30", "Khan Residence", "30 Charminar Road, Hyderabad", "Sana"),
  newyear: at("2027-12-31T21:00", "Skyline Rooftop", "88 Ring Road, Delhi", "Aditya"),
  graduation: at("2027-05-29T18:00", "The Campus Club", "11 College Road, Manipal", "Varun"),
  garba: at("2027-10-02T20:00", "Rangoli Grounds", "7 Station Road, Ahmedabad", "Hetal"),
  retirement: at("2027-07-30T19:00", "The Heritage Club", "2 Mall Road, Shimla", "Suresh"),
  pool: at("2027-05-08T14:00", "Blue Bay Resort", "19 Beach Road, Goa", "Zoya"),
  farewell: at("2027-08-21T18:30", "Corner Cafe", "33 Lake View Road, Kolkata", "Arnab"),
};
