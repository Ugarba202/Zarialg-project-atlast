// Only supplied to a loopback Next server under Playwright. No live requests or real records.
export const mapBaseURL = "http://127.0.0.1:3112";
export const mapFixtures = JSON.stringify([
  {
    id: "one",
    title: "Example school",
    category: "education",
    geometry: { type: "Point", coordinates: [1, 2] },
    photos: ["first", "second"].map((name) => ({
      src: `/projects/one/${name}.jpg`,
      alt: "Example placeholder",
      caption: name,
      approved: true,
    })),
  },
  {
    id: "two",
    title: "Example centre",
    category: "skills",
    geometry: { type: "Point", coordinates: [1.001, 2] },
  },
  {
    id: "three",
    title: "Example water",
    category: "water",
    geometry: { type: "Point", coordinates: [1.04, 2.03] },
  },
  { id: "four", title: "List only project", category: "roads", geometry: null },
]);
