import { expect, it } from "vitest";
import { parseLocations, hasPosition } from "../../src/lib/explorer/locations";
import { previewState } from "../../src/lib/explorer/preview";
import { groupSites, frameSites } from "../../src/lib/maps/viewport";

const item = {
  id: "sample",
  category: "education",
  title: "Example",
  geometry: { type: "Point", coordinates: [-4, 2] },
};

it("maps GeoJSON longitude first and drops private fields and unverified claims", () => {
  const [record] = parseLocations(
    JSON.stringify([{ ...item, notes: "private", status: "Completed" }]),
  );
  expect(record.position).toEqual({ lat: 2, lng: -4 });
  expect(record.status).toBe("Unknown");
  expect(record).not.toHaveProperty("notes");
});

it.each([
  [181, 0],
  [0, -91],
  ["3", 1],
  [1, 2, 3],
  [null, 3],
])("rejects invalid points (%s)", (...coordinates) => {
  expect(() =>
    parseLocations(JSON.stringify([{ ...item, geometry: { type: "Point", coordinates } }])),
  ).toThrow();
});

it("rejects duplicate IDs, unsupported geometry and invalid categories", () => {
  expect(() => parseLocations(JSON.stringify([item, item]))).toThrow();
  expect(() =>
    parseLocations(JSON.stringify([{ ...item, geometry: { type: "LineString" } }])),
  ).toThrow();
  expect(() => parseLocations(JSON.stringify([{ ...item, category: "other" }]))).toThrow();
});

it("only accepts explicitly approved, captioned images in the correct project directory", () => {
  const photo = {
    src: "/projects/sample/school.webp",
    alt: "Placeholder",
    caption: "Example",
    approved: true,
  };
  const photos = [
    photo,
    { ...photo, approved: false },
    { ...photo, alt: "" },
    ...[
      "https://example.org/1.jpg",
      "/projects/sample/../secret.jpg",
      "/projects/else/1.png",
      "/projects/sample/a.svg",
      "/projects/sample/1%2Ffile.jpg",
    ].map((src) => ({ ...photo, src })),
  ];
  expect(parseLocations(JSON.stringify([{ ...item, photos }]))[0].photos).toEqual([
    { src: photo.src, caption: photo.caption, alt: photo.alt },
  ]);
});

it("keeps a record without geometry list-only and separates the review from the diagram", () => {
  const records = parseLocations(JSON.stringify([{ ...item, geometry: null }]));
  const state = previewState(new URLSearchParams("selected=school-b&details=1"), records);
  expect(state.matches).toHaveLength(1);
  expect(state.matches.filter(hasPosition)).toHaveLength(0);
  expect(state.selected).toBeUndefined();
  expect(state.detail).toBeFalsy();
});

it("groups close markers until zoomed in and centres a single result at its original point", () => {
  const sites = parseLocations(
    JSON.stringify([
      item,
      {
        ...item,
        id: "second",
        geometry: {
          type: "Point",
          coordinates: [-3.999, 2],
        },
      },
    ]),
  ).filter(hasPosition);
  const project = ({ lng, lat }: { lng: number; lat: number }) => ({ x: lng, y: lat });
  expect(groupSites(sites, 14, project)).toHaveLength(1);
  expect(groupSites(sites, 18, project)).toHaveLength(2);
  const calls: unknown[] = [];
  frameSites(
    {
      getDiv: () => ({ clientHeight: 600 }),
      setCenter: (point: unknown) => calls.push(point),
      setZoom: (zoom: number) => calls.push(zoom),
    } as unknown as google.maps.Map,
    [sites[0]],
  );
  expect(calls).toEqual([{ lat: 2, lng: -4 }, 18]);
});
