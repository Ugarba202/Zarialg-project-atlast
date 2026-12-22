import { expect, it } from "vitest";
import { categories, findCategory } from "../../src/lib/categories";

it("gives every category a unique URL-safe identifier and a readable label", () => {
  const ids = categories.map(({ id }) => id);
  expect(new Set(ids).size).toBe(categories.length);
  for (const { id, label } of categories) {
    expect(id).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
    expect(label.trim()).not.toBe("");
    expect(findCategory(id)?.label).toBe(label);
  }
});

it.each([null, "", "construction", "Education", "constructor", "__proto__"])(
  "leaves the general heading in place for %s",
  (input) => {
    expect(findCategory(input)).toBeUndefined();
  },
);
