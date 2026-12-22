import { expect, it } from "vitest";
import { examples, previewState, previewUrl } from "../../src/lib/explorer/preview";
import { categories } from "../../src/lib/categories";

const read = (query: string) => previewState(new URLSearchParams(query));

it("keeps fictional examples identifiable without publishing locations or media", () => {
  expect(new Set(examples.map((item) => item.id)).size).toBe(examples.length);
  for (const item of examples) {
    expect(Object.keys(item).sort()).toEqual(["category", "id", "status", "title"]);
    expect(categories.some((category) => category.id === item.category)).toBe(true);
  }
});

it("combines category, status and a case-insensitive title query", () => {
  const { matches, selected } = read("category=education&status=Completed&q=+sChOoL+");
  expect(matches.map((item) => item.id)).toEqual(["school-b"]);
  expect(selected?.id).toBe("school-b");
  expect(read("category=water&status=Completed&q=school").matches).toEqual([]);
});

it("rejects unknown selections, invalid categories and invalid status values", () => {
  const state = read("category=__proto__&status=extra&selected=constructor&details=1");
  expect(state.matches).toEqual(examples);
  expect(state.selected).toBeUndefined();
  expect(state.detail).toBeFalsy();
});

it("keeps an explicitly closed card closed and hides records outside the results", () => {
  expect(read("selected=none").selected).toBeUndefined();
  expect(read("category=education&selected=water-a&details=1").detail).toBeFalsy();
  expect(read("q=no-such-project").selected).toBeUndefined();
});

it("encodes search values and preserves filters when returning from details", () => {
  expect(previewUrl("?category=roads&selected=road-a&details=1", { details: null, q: "A&B" })).toBe(
    "/explore?category=roads&selected=road-a&q=A%26B",
  );
  expect(previewUrl("?q=school", { q: null })).toBe("/explore");
});
