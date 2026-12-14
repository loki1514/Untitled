// Free-licence photography (Unsplash licence). Placeholders until GAME's own shoot at
// Srinivas University (recommended — see docs/research/REFERENCES.md §6).
const u = (id: string, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const PHOTOS = {
  friends: { src: u("photo-1558023598-0afa967eac90"), alt: "College friends laughing together", credit: "Anubhav Shekhar" },
  campusGroup: { src: u("photo-1558023608-bbcc13ffdc24"), alt: "Four students outdoors on campus", credit: "Anubhav Shekhar", pos: "50% 85%" },
  workshop: { src: u("photo-1686624386665-4cd01b96d0f6"), alt: "Students writing ideas at a workshop table", credit: "Aswin Thomas Bony" },
  teamTable: { src: u("photo-1682962232755-f1d051ddb638"), alt: "A team discussing around a wooden table", credit: "Sanket Mishra" },
  classroom: { src: u("photo-1573894998033-c0cef4ed722b"), alt: "Girls in a classroom", credit: "Yogendra Singh" },
  duo: { src: u("photo-1660734194655-d5a4ca09d82e"), alt: "Two young men smiling", credit: "Shabd Dawesar" },
  steps: { src: u("photo-1635246550194-11af93a2763f"), alt: "Students sitting on campus steps", credit: "Suraj Anandan" },
  thinker: { src: u("photo-1604177091072-b7b677a077f6"), alt: "Young woman on a campus bench", credit: "Amit Ranjan" },
  phone: { src: u("photo-1667655861998-46fe4c29a4cf"), alt: "Young man holding a phone", credit: "Aejaz Memon" },
  books: { src: u("photo-1656266724105-302774929dfd"), alt: "Student with stacks of books on the grass", credit: "Anik Mandal" },
  studyPair: { src: u("photo-1637589316488-6d4c41b335cd"), alt: "Two students studying a book together", credit: "Fotos" },
  builder: { src: u("photo-1637589308599-3478cc55510d"), alt: "Young man building something on a laptop", credit: "Fotos" },
  potter: { src: u("photo-1756201409582-e0abcd78a12b"), alt: "A potter shaping clay — a micro-enterprise at work", credit: "Amrit Das" },
  loom: { src: u("photo-1786871204247-60f342ae81a8"), alt: "A handloom with colourful fabric", credit: "Kushagra Dhall" },
  tailor: { src: u("photo-1791962831671-c869576205f0"), alt: "A tailor cutting fabric in a small workshop", credit: "atelierbyvineeth" },
  woodshop: { src: u("photo-1769430838075-4bbbd79f914b"), alt: "Workers in a woodworking workshop", credit: "Zoshua Colah" },
} as const;

export type PhotoKey = keyof typeof PHOTOS;
