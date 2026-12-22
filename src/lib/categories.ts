// Navigation vocabulary from P01. It carries no project or coverage claims.
export const categories = [
  { id: "education", label: "Education" },
  { id: "roads", label: "Roads" },
  { id: "bridges", label: "Bridges" },
  { id: "healthcare", label: "Healthcare" },
  { id: "water", label: "Water" },
  { id: "energy", label: "Energy" },
  { id: "inclusion", label: "Inclusion" },
  { id: "skills", label: "Skills & other" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export function findCategory(id: string | null) {
  return categories.find((category) => category.id === id);
}
