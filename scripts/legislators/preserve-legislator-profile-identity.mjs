// Exact official member ID + district + source name matches preserve established
// profile URLs when the House or Senate roster alters display names, not officeholders.
// Reconciled against the 2026-12-03 official refresh and prior verified roster.
const ALIASES = [
  [
    3,
    "2335",
    "Cecil Bell Jr.",
    "Cecil Bell",
    "cecil-bell"
  ],
  [
    20,
    "3525",
    "Terry M. Wilson",
    "Terry Wilson",
    "terry-wilson"
  ],
  [
    23,
    "4290",
    "Terri Leo Wilson",
    "Terri Leo-Wilson",
    "terri-leo-wilson"
  ],
  [
    30,
    "4620",
    "AJ Louderback",
    "A.J. Louderback",
    "a-j-louderback"
  ],
  [
    36,
    "2060",
    "Sergio Muñoz Jr.",
    "Sergio Muñoz",
    "sergio-munoz"
  ],
  [
    39,
    "3780",
    "Armando \"Mando\" Martinez",
    "Mando Martinez",
    "mando-martinez"
  ],
  [
    41,
    "2325",
    "R.D. \"Bobby\" Guerra",
    "Bobby Guerra",
    "bobby-guerra"
  ],
  [
    42,
    "4215",
    "Richard Peña Raymond",
    "Richard Raymond",
    "richard-raymond"
  ],
  [
    43,
    "2065",
    "J. M. Lozano",
    "J.M. Lozano",
    "j-m-lozano"
  ],
  [
    63,
    "4125",
    "Benjamin Bumgarner",
    "Ben Bumgarner",
    "ben-bumgarner"
  ],
  [
    70,
    "4345",
    "Mihaela Plesa",
    "Mihaela Pleșa",
    "mihaela-plesa"
  ],
  [
    75,
    "2410",
    "Mary E. González",
    "Mary González",
    "mary-gonzalez"
  ],
  [
    77,
    "4710",
    "Vincent Perez",
    "Vince Perez",
    "vince-perez"
  ],
  [
    84,
    "4360",
    "Carl H. Tepper",
    "Carl Tepper",
    "carl-tepper"
  ],
  [
    86,
    "4530",
    "John T. Smithee",
    "John Smithee",
    "john-smithee"
  ],
  [
    90,
    "3060",
    "Ramon Romero Jr.",
    "Ramon Romero",
    "ramon-romero"
  ],
  [
    102,
    "3735",
    "Ana-María Rodríguez Ramos",
    "Ana-Maria Rodriguez Ramos",
    "ana-maria-rodriguez-ramos"
  ],
  [
    112,
    "2510",
    "Angie Chen Button",
    "Angie Button",
    "angie-button"
  ],
  [
    113,
    "3565",
    "Rhetta Andrews Bowers",
    "Rhetta Bowers",
    "rhetta-bowers"
  ],
  [
    115,
    "4495",
    "Cassandra Garcia Hernandez",
    "Cas Garcia Hernandez",
    "cas-garcia-hernandez"
  ],
  [
    119,
    "3950",
    "Elizabeth \"Liz\" Campos",
    "Liz Campos",
    "liz-campos"
  ],
  [
    123,
    "3110",
    "Diego M. Bernal",
    "Diego Bernal",
    "diego-bernal"
  ],
  [
    131,
    "2100",
    "Alma A. Allen",
    "Alma Allen",
    "alma-allen"
  ],
  [
    135,
    "3635",
    "Jon E. Rosenthal",
    "Jon Rosenthal",
    "jon-rosenthal"
  ],
  [
    136,
    "3595",
    "John H. Bucy lll",
    "John Bucy",
    "john-bucy"
  ],
  [
    142,
    "2650",
    "Harold V. Dutton Jr.",
    "Harold Dutton",
    "harold-dutton"
  ],
  [
    146,
    "4765",
    "Lauren Ashley Simmons",
    "Lauren Simmons",
    "lauren-simmons"
  ],
  [
    147,
    "4105",
    "Jolanda \"Jo\" Jones",
    "Jo Jones",
    "jo-jones"
  ]
];

export function preserveLegislatorProfileIdentity(seat) {
  if (seat.vacant) return seat;
  if (seat.chamber === 'senate') {
    if (seat.district === 20 && seat.website === "https://senate.texas.gov/member.php?d=20" && seat.name === "Juan \"Chuy\" Hinojosa") {
      return { ...seat, name: "Chuy Hinojosa", slug: "chuy-hinojosa", authority: seat.authority ? { ...seat.authority, slug: "chuy-hinojosa" } : null };
    }
    return seat;
  }
  if (seat.chamber !== 'house') return seat;
  const alias = ALIASES.find(([district, id, name]) =>
    seat.district === district && seat.website === `https://house.texas.gov/members/${id}` && seat.name === name);
  if (!alias) return seat;
  const [, , , name, slug] = alias;
  return { ...seat, name, slug, authority: seat.authority ? { ...seat.authority, slug } : null };
}
